import { action } from "../shared/action.js";
import type { IncomingMessage, ServerResponse } from "node:http";
import { randomBytes, createHash } from "node:crypto";
import pg from "pg";
import { z } from "zod";
import { checkBotId } from "botid/server";
import {
  applyAnswer,
  other,
  resolved,
  type PlayerId,
  type StationProgress,
} from "../shared/game.js";
import { portraits } from "../app/src/portraits.js";
import data from "../data/hue-stations.json" with { type: "json" };

const stationAnswer = new Map(
  [...data.historicalSites, ...Object.values(data.extraCategories)].flatMap(
    (b) => b.items.map((i) => [i.id, i.challenge.answerIndex] as const),
  ),
);

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 3,
  idleTimeoutMillis: 5000,
  connectionTimeoutMillis: 8000,
});
pool.on("error", () => console.error("Database connection lost"));
const secret = () => randomBytes(32).toString("hex");
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const profile = z.strictObject({
  name: z.string().trim().min(1).max(14),
  char: z.string().refine((c) => portraits.some((p) => p.id === c)),
});
const tripProfile = profile.extend({
  startDate: z.iso
    .date()
    .refine((d) => !d.startsWith("0000"))
    .nullish(),
});
class Failure extends Error {
  constructor(
    public code: number,
    message: string,
  ) {
    super(message);
  }
}
function fail(code: number, msg: string): never {
  throw new Failure(code, msg);
}
const invalid = () => fail(403, "Mã không hợp lệ hoặc đã hết hạn.");
class StationConflict extends Failure {}
function conflict(): never {
  throw new StationConflict(409, "Trạm đã thay đổi. Sổ sẽ cập nhật lại.");
}
const env = process.env;
const secure = !!env.VERCEL || env.NODE_ENV === "production";
const cookie = secure ? "__Host-soan" : "soan";
const ttl = Number(env.INVITE_TTL_MINUTES) || 10;
const poll = Number(env.POLL_INTERVAL_MS) || 4000;
const idle = Number(env.IDLE_POLL_INTERVAL_MS) || 30000;
type Request = IncomingMessage & { body?: unknown };
async function body(req: Request, limit = 8192) {
  if (!req.headers["content-type"]?.startsWith("application/json"))
    fail(415, "Cần JSON");
  if (req.body !== undefined) return req.body;
  let s = "";
  for await (const chunk of req) {
    s += chunk;
    if (s.length > limit) fail(413, "Dữ liệu quá dài");
  }
  try {
    return JSON.parse(s);
  } catch {
    fail(400, "JSON không hợp lệ");
  }
}
export default async function handler(req: Request, res: ServerResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Type", "application/json");
  const url = new URL(req.url!, "http://local");
  const path = url.pathname.slice(5);
  const read = ["state", "session"].includes(path);
  let db: pg.PoolClient | undefined;
  let issue: string | undefined;
  try {
    if (req.method !== (read ? "GET" : path === "profile" ? "PATCH" : "POST"))
      fail(405, "Sai phương thức");
    if (
      !read &&
      req.headers.origin !==
        (secure ? "https://" : "http://") + req.headers.host
    )
      fail(403, "Sai nguồn yêu cầu");
    const b = read ? {} : await body(req, path === "photos" ? 410000 : 8192);
    const token = hash(
      req.headers.cookie
        ?.split(/; */)
        .find((s) => s.startsWith(cookie + "="))
        ?.slice(cookie.length + 1) ?? "",
    );
    if (path === "trips") {
      if (env.TRIP_CREATION_ENABLED === "false")
        fail(503, "Tạm dừng nhận chuyến mới.");
      if (
        secure &&
        !(
          await checkBotId({
            developmentOptions: { isDevelopment: false },
            advancedOptions: { headers: req.headers, checkLevel: "basic" },
          })
        ).isHuman
      )
        fail(403, "Không thể xác minh trình duyệt.");
    }
    db = await pool.connect();
    const client = db;
    const rows = async (sql: string, ...values: unknown[]) =>
      (await client.query(sql, values)).rows;
    const one = async (sql: string, ...v: unknown[]) =>
      (await rows(sql, ...v))[0];
    const create = path === "trips";
    const limited =
      create || ["join", "recover", "invites/preview"].includes(path);
    const key = hash(
      (create ? "create" : "attempt") +
        String(
          secure
            ? (req.headers["x-vercel-forwarded-for"] ??
                req.headers["x-real-ip"])
            : req.socket.remoteAddress,
        ),
    );
    if (limited) {
      const limit = create ? 3 : 10;
      const count = await one(
        `INSERT INTO rate_limits VALUES($1,1,now()+$2::interval)
 ON CONFLICT(key) DO UPDATE SET hits=case when rate_limits.expires<=now() then 1 else rate_limits.hits+1 end,
 expires=case when rate_limits.expires<=now() then excluded.expires else rate_limits.expires end returning hits`,
        key,
        create ? "1 hour" : "15 min",
      );
      if (count.hits > limit)
        fail(429, "Bạn đã thử nhiều lần. Vui lòng thử lại sau.");
    }
    await rows("BEGIN");
    async function start(trip: string, p: PlayerId) {
      issue = secret();
      const code = randomBytes(16).toString("hex").match(/.{4}/g)!.join("-");
      await rows(
        "DELETE FROM sessions WHERE token=$1 OR (trip=$2 AND slot=$3)",
        token,
        trip,
        p,
      );
      await rows(
        "INSERT INTO sessions(token,trip,slot) VALUES($1,$2,$3)",
        hash(issue),
        trip,
        p,
      );
      await rows(
        "INSERT INTO recovery_tokens VALUES($1,$2,$3) ON CONFLICT(trip,slot) DO UPDATE SET token=excluded.token",
        hash(code),
        trip,
        p,
      );
      return { code };
    }
    async function capacity() {
      if (
        (
          await one(
            "SELECT count(*)::int AS n FROM trips WHERE status='active' AND touched>now()-interval '24 hours'",
          )
        ).n >= (Number(env.MAX_ACTIVE_TRIPS) || 10)
      )
        fail(503, "Đang đủ số chuyến. Vui lòng thử lại sau.");
    }
    async function run() {
      if (create) {
        const { startDate, ...info } = tripProfile.parse(b);
        await rows("SELECT pg_advisory_xact_lock(79581)");
        await rows(
          "DELETE FROM trips WHERE status='waiting' AND created<now()-interval '24 hours'",
        );
        await rows("DELETE FROM rate_limits WHERE expires<now()");
        await capacity();
        const { id } = await one(
          "INSERT INTO trips(content,start_date) VALUES($1,$2) RETURNING id",
          data.meta.version,
          startDate,
        );
        await rows("INSERT INTO members VALUES($1,'p1',$2)", id, info);
        return start(id, "p1");
      }
      if (path === "join" || path === "invites/preview") {
        const invite = hash(z.string().max(128).parse(b?.token));
        if (path === "join") await rows("SELECT pg_advisory_xact_lock(79581)");
        const room = await one(
          `SELECT t.id,m.profile->>'name' AS name FROM trips t JOIN invites i ON i.trip=t.id JOIN members m ON m.trip=t.id AND m.slot='p1'
 WHERE i.token=$1 AND i.expires>now() AND t.status='waiting' AND t.created>now()-interval '24 hours' FOR UPDATE OF t`,
          invite,
        );
        if (!room) invalid();
        if (path === "invites/preview") return { name: room.name };
        await capacity();
        if (
          await one(
            "SELECT 1 FROM sessions WHERE token=$1 AND trip=$2",
            token,
            room.id,
          )
        )
          fail(409, "Bạn đã ở trong chuyến này.");
        if (
          !(await one(
            "DELETE FROM invites WHERE trip=$1 AND token=$2 AND expires>now() RETURNING trip",
            room.id,
            invite,
          ))
        )
          invalid();
        await rows(
          "INSERT INTO members VALUES($1,'p2',$2)",
          room.id,
          profile.parse(b.profile),
        );
        await rows(
          "UPDATE trips SET revision=revision+1,status='active',touched=now() WHERE id=$1",
          room.id,
        );
        return start(room.id, "p2");
      }
      if (path === "recover") {
        const code = hash(
          z.string().trim().toLowerCase().max(64).parse(b?.code),
        );
        const member = await one(
          "SELECT trip,slot FROM recovery_tokens WHERE token=$1 FOR UPDATE",
          code,
        );
        if (!member) invalid();
        return start(member.trip, member.slot);
      }
      if (path === "logout") {
        await rows("DELETE FROM sessions WHERE token=$1", token);
        issue = "";
        return {};
      }
      const t = await one(
        `SELECT t.*,to_char(t.start_date,'YYYY-MM-DD') AS departure,s.slot FROM trips t JOIN sessions s ON s.trip=t.id WHERE s.token=$1 AND s.expires>now() AND (t.status!='waiting' OR t.created>now()-interval '24 hours') ${path === "photos" ? "" : read ? "FOR SHARE OF t" : "FOR UPDATE OF t,s"}`,
        token,
      );
      if (!t) fail(401, "Phiên đã hết hạn. Hãy khôi phục bằng mã cá nhân.");
      const id: string = t.id,
        p: PlayerId = t.slot;
      if (!read && req.headers["x-trip"] !== t.id + ":" + t.slot)
        fail(409, "Phiên đã đổi. Hãy tải lại.");
      if (t.content !== data.meta.version)
        fail(409, "Cần cập nhật phiên bản nội dung.");
      if (path === "photos") {
        if (t.status !== "active") invalid();
        const { photos } = await import("./photos.js");
        return photos(client, id, p, b, fail);
      }
      if (read) {
        if (
          path === "state" &&
          url.searchParams.get("since") === String(t.revision) &&
          url.searchParams.get("trip") === id &&
          url.searchParams.get("slot") === p
        )
          return null;
        const snapshot = await one(
          `SELECT
 (SELECT jsonb_object_agg(slot,profile) FROM members WHERE trip=$1) profiles,
 (SELECT jsonb_object_agg(station,state) FROM station_progress WHERE trip=$1) entries,
 (SELECT jsonb_agg(jsonb_build_object('station',station,'slot',slot,'rating',rating,'note',CASE WHEN slot=$2 THEN note END)) FROM player_entries WHERE trip=$1 AND (slot=$2 OR rating IS NOT NULL)) personal`,
          id,
          p,
        );
        const entries = snapshot.entries
          ? Object.fromEntries(
              Object.entries(
                snapshot.entries as Record<string, StationProgress>,
              ).map(([k, v]) => {
                if (!resolved(v) && v.choices) {
                  const choices = { ...v.choices };
                  delete choices[other(p)];
                  return [k, { ...v, choices }];
                }
                return [k, v];
              }),
            )
          : null;
        return {
          ...snapshot,
          entries,
          tripId: id,
          active: p,
          status: t.status,
          revision: t.revision,
          startDate: t.departure,
          poll,
          idle,
        };
      }
      if (path === "invites") {
        if (t.status !== "waiting" || p !== "p1") invalid();
        const invite = secret();
        await rows("DELETE FROM invites WHERE trip=$1", id);
        await rows(
          "INSERT INTO invites VALUES($1,$2,now()+$3::interval)",
          id,
          hash(invite),
          ttl + " minutes",
        );
        return { token: invite, ttl };
      }
      if (path === "profile") {
        const { startDate, ...info } = tripProfile.parse(b);
        if (startDate !== undefined)
          await rows(
            "UPDATE trips SET start_date=$2 WHERE id=$1",
            id,
            startDate,
          );
        await rows(
          "UPDATE members SET profile=$3 WHERE trip=$1 AND slot=$2",
          id,
          p,
          info,
        );
      } else if (path === "actions") {
        if (t.status !== "active") fail(409, "Chuyến chưa sẵn sàng.");
        const a = action.parse(b),
          s = a.stationId,
          digest = hash(JSON.stringify(a));
        const old = await one(
          "SELECT digest,revision FROM operations WHERE trip=$1 AND slot=$2 AND id=$3",
          id,
          p,
          a.operationId,
        );
        if (old) {
          if (old.digest !== digest) conflict();
          return { revision: old.revision };
        }
        if (a.action === "save_note" || a.action === "rate_food") {
          const col = a.action === "save_note" ? "note" : "rating";
          await rows(
            `INSERT INTO player_entries(trip,slot,station,${col}) VALUES($1,$2,$3,$4) ON CONFLICT(trip,slot,station) DO UPDATE SET ${col}=excluded.${col}`,
            id,
            p,
            s,
            a.value,
          );
        } else {
          const e = (
            await one(
              "SELECT state FROM station_progress WHERE trip=$1 AND station=$2",
              id,
              s,
            )
          )?.state ?? {
            stationId: s,
            notes: {},
            stampedBy: null,
            playerStatus: { p1: "pending", p2: "pending" },
          };
          const next = (() => {
            try {
              const correct = stationAnswer.get(s);
              if (correct === undefined) throw Error("Thiếu đáp án trạm");
              return applyAnswer(e, p, a.value, correct);
            } catch {
              return conflict();
            }
          })();
          await rows(
            "INSERT INTO station_progress VALUES($1,$2,$3) ON CONFLICT(trip,station) DO UPDATE SET state=excluded.state",
            id,
            s,
            resolved(next)
              ? { ...next, completedAt: new Date().toISOString() }
              : next,
          );
        }
        await rows(
          "INSERT INTO operations VALUES($1,$2,$3,$4,$5)",
          id,
          p,
          a.operationId,
          digest,
          t.revision + 1,
        );
      } else fail(404, "Không tìm thấy");
      await rows(
        "UPDATE trips SET revision=revision+1,touched=now() WHERE id=$1",
        id,
      );
      return { revision: t.revision + 1 };
    }
    const result = await run();
    if (limited && !create)
      await rows(
        "UPDATE rate_limits SET hits=greatest(hits-1,0) WHERE key=$1",
        key,
      );
    await rows("COMMIT");
    if (issue !== undefined)
      res.setHeader(
        "Set-Cookie",
        cookie +
          "=" +
          issue +
          "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
          (issue ? 2592000 : 0) +
          (secure ? "; Secure" : ""),
      );
    if (result === null) res.statusCode = 204;
    res.end(result === null ? undefined : JSON.stringify(result));
  } catch (e) {
    if (db) await db.query("ROLLBACK").catch(() => {});
    res.statusCode =
      e instanceof Failure ? e.code : e instanceof z.ZodError ? 400 : 500;
    if (res.statusCode === 500)
      console.error(
        "API failure",
        path,
        (e as Error).name,
        (e as NodeJS.ErrnoException).code,
      );
    res.end(
      JSON.stringify({
        reason: e instanceof StationConflict ? "station_conflict" : undefined,
        error:
          e instanceof Failure
            ? e.message
            : res.statusCode === 400
              ? "Thông tin không hợp lệ."
              : "Không thể kết nối máy chủ.",
      }),
    );
  } finally {
    db?.release();
  }
}
