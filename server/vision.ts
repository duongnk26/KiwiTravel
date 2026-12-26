import type { IncomingMessage, ServerResponse } from "node:http";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import { z } from "zod";
import {
  formatKnowledgeForPrompt,
  selectKnowledgeForSite,
  type KnowledgeBundle,
  type KnowledgeDoc,
} from "../shared/knowledge.js";
import {
  VALID_VISION_SITES,
  type VisionCoverage,
  type VisionEvent,
  type VisionSiteId,
  type VisionSource,
} from "../shared/vision.js";
import stationsData from "../data/hue-stations.json" with { type: "json" };

const META_DELIMITER = "---META---";
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";

const ALL_STATION_IDS = [
  ...stationsData.historicalSites,
  ...Object.values(stationsData.extraCategories),
].flatMap((g) => g.items.map((i) => i.id));

const requestSchema = z.strictObject({
  siteId: z.enum(VALID_VISION_SITES).default("common"),
  jpeg: z.base64().min(100).max(450000),
  question: z.string().trim().max(300).optional(),
});

const bundleCache = new Map<string, KnowledgeBundle>();

export function loadKnowledgeBundle(siteId: string): KnowledgeBundle {
  const cached = bundleCache.get(siteId);
  if (cached) return cached;
  const filePath = path.join(
    process.cwd(),
    "knowledge/built",
    `${siteId}.json`,
  );
  if (!fs.existsSync(filePath)) {
    return { siteId, name: siteId, builtAt: "", docs: [] };
  }
  const parsed: KnowledgeBundle = JSON.parse(fs.readFileSync(filePath, "utf8"));
  bundleCache.set(siteId, parsed);
  return parsed;
}

export type Beat1Meta = {
  coverage: VisionCoverage;
  matchedDocIds: string[];
  openSearchQuery: string | null;
};

export function parseMetaJson(raw: string): Beat1Meta {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  try {
    const obj = JSON.parse(cleaned);
    const coverage: VisionCoverage =
      obj.coverage === "full" ||
      obj.coverage === "partial" ||
      obj.coverage === "none"
        ? obj.coverage
        : "partial";
    const matchedDocIds = Array.isArray(obj.matchedDocIds)
      ? obj.matchedDocIds.filter((x: unknown): x is string => typeof x === "string")
      : [];
    const openSearchQuery =
      typeof obj.openSearchQuery === "string" && obj.openSearchQuery.trim()
        ? obj.openSearchQuery.trim().slice(0, 200)
        : null;
    return { coverage, matchedDocIds, openSearchQuery };
  } catch {
    return { coverage: "partial", matchedDocIds: [], openSearchQuery: null };
  }
}

export class MetaStreamSplitter {
  private pending = "";
  private inMeta = false;
  private metaBuffer = "";

  push(chunk: string): string {
    if (this.inMeta) {
      this.metaBuffer += chunk;
      return "";
    }
    this.pending += chunk;
    const idx = this.pending.indexOf(META_DELIMITER);
    if (idx !== -1) {
      const before = this.pending.slice(0, idx);
      this.metaBuffer = this.pending.slice(idx + META_DELIMITER.length);
      this.pending = "";
      this.inMeta = true;
      return before;
    }
    const keep = META_DELIMITER.length - 1;
    if (this.pending.length <= keep) return "";
    const emit = this.pending.slice(0, this.pending.length - keep);
    this.pending = this.pending.slice(this.pending.length - keep);
    return emit;
  }

  finish(): { trailingText: string; meta: Beat1Meta } {
    if (this.inMeta) {
      return { trailingText: "", meta: parseMetaJson(this.metaBuffer) };
    }
    const trailingText = this.pending;
    this.pending = "";
    return {
      trailingText,
      meta: { coverage: "partial", matchedDocIds: [], openSearchQuery: null },
    };
  }
}

export function buildBeat1SystemPrompt(
  siteName: string,
  knowledgeText: string,
): string {
  return [
    "Bạn là trợ lý khảo cứu văn hóa & lịch sử Huế cho ứng dụng Sổ Ấn Kinh Kỳ.",
    `Người dùng đang ở khu vực: ${siteName}.`,
    "NGUYÊN TẮC BẮT BUỘC:",
    "1. CHỈ dùng sử liệu trong KHO TƯ LIỆU CHUẨN bên dưới cho mọi mốc niên đại, tên vua, sự kiện lịch sử. TUYỆT ĐỐI KHÔNG tự bịa sử liệu ngoài kho ở nhịp này.",
    "2. Được phép mô tả trung thực những gì nhìn thấy trực tiếp trên ảnh (chất liệu, hoa văn, chữ Hán/Nôm nếu đọc rõ). Nếu ảnh mờ/góc hẹp không đủ khẳng định tên công trình cụ thể, hãy nói rõ mức độ chắc chắn thay vì đoán bừa.",
    "3. Với mục gắn nhãn [CHỐNG LỘ ĐÁP ÁN], TUYỆT ĐỐI KHÔNG tiết lộ số đếm, chi tiết đáp án trắc nghiệm Bingo của trạm đó.",
    "4. Luôn tuân thủ mục 'Tránh nhầm lẫn' trong kho để không lặp lại lỗi sai phổ biến trên mạng.",
    "5. Trình bày ngắn gọn bằng tiếng Việt (tối đa 160 từ, chia 2–3 ý ngắn dễ đọc dưới nắng).",
    `6. Kết thúc câu trả lời bằng đúng 1 dòng phân cách ${META_DELIMITER} và ngay sau đó là 1 dòng JSON hợp lệ duy nhất (không markdown):`,
    '{"coverage":"full|partial|none","matchedDocIds":["kb-..."],"openSearchQuery":"từ khóa tìm kiếm ngắn gọn bằng tiếng Việt nếu coverage khác full, hoặc null nếu full"}',
    "",
    "=== KHO TƯ LIỆU CHUẨN ===",
    knowledgeText,
  ].join("\n");
}

export function buildBeat2SystemPrompt(
  siteName: string,
  avoidErrors: string[],
): string {
  return [
    `Bạn đang tra cứu bổ sung nguồn mở trên web cho du khách tại ${siteName}, Huế.`,
    "Chỉ bổ sung thông tin mới từ kết quả tìm kiếm Google để lấp phần kho nội bộ còn thiếu (ví dụ: hiện vật cụ thể, dịch nghĩa chữ Hán/Nôm, bối cảnh món ăn/quán).",
    "Trình bày ngắn gọn bằng tiếng Việt (tối đa 130 từ), nêu rõ nếu nguồn web chưa thống nhất.",
    avoidErrors.length
      ? `Tránh lặp lại các lỗi sai phổ biến sau: ${avoidErrors.join(" | ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

type GeminiChunk = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    groundingMetadata?: {
      groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
    };
  }>;
};

export async function* streamGemini(
  apiKey: string,
  model: string,
  payload: unknown,
  signal: AbortSignal,
  fetchImpl: typeof fetch = fetch,
): AsyncGenerator<{ text?: string; groundingSources?: VisionSource[] }> {
  const url = `${GEMINI_BASE}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;
  const res = await fetchImpl(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  if (!res.ok || !res.body) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const dataStr = line.slice(5).trim();
        if (!dataStr || dataStr === "[DONE]") continue;
        let parsed: GeminiChunk;
        try {
          parsed = JSON.parse(dataStr);
        } catch {
          continue;
        }
        const candidate = parsed.candidates?.[0];
        const parts = candidate?.content?.parts ?? [];
        const text = parts.map((p) => p.text ?? "").join("");
        const webChunks =
          candidate?.groundingMetadata?.groundingChunks
            ?.map((c) => c.web)
            .filter((w): w is { uri: string; title?: string } => !!w?.uri)
            .map((w) => ({
              label: w.title?.trim() || w.uri,
              url: w.uri,
            })) ?? [];
        if (text || webChunks.length) {
          yield {
            ...(text ? { text } : {}),
            ...(webChunks.length ? { groundingSources: webChunks } : {}),
          };
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export type RunVisionOptions = {
  siteId: VisionSiteId;
  jpeg: string;
  question?: string;
  pendingStationIds: Iterable<string>;
  apiKey: string;
  model?: string;
  beat1TimeoutMs?: number;
  beat2TimeoutMs?: number;
  signal?: AbortSignal;
  loadBundle?: (siteId: string) => KnowledgeBundle;
  streamImpl?: typeof streamGemini;
};

export async function runVisionTwoBeat(
  opts: RunVisionOptions,
  emit: (event: VisionEvent) => void,
): Promise<void> {
  const model = opts.model || DEFAULT_MODEL;
  const loader = opts.loadBundle ?? loadKnowledgeBundle;
  const streamer = opts.streamImpl ?? streamGemini;

  const siteBundle = loader(opts.siteId);
  const commonBundle = opts.siteId === "common" ? { docs: [] as KnowledgeDoc[] } : loader("common");
  const selectedDocs = selectKnowledgeForSite(
    siteBundle.docs,
    commonBundle.docs,
    opts.pendingStationIds,
  );
  const docById = new Map(selectedDocs.map((d) => [d.id, d]));
  const knowledgeText = formatKnowledgeForPrompt(selectedDocs);
  const avoidErrors = selectedDocs.flatMap((d) => d.avoidErrors ?? []);
  const protectedTitles = selectedDocs.filter(d => d.spoilerProtected).map(d => d.title);
  if (protectedTitles.length) avoidErrors.push("Không tiết lộ đáp án, số đếm, vật liệu hay chi tiết thử thách ở các trạm chưa kết thúc kể cả khi tra cứu web: " + protectedTitles.join(", "));

  const userPrompt = opts.question
    ? `Câu hỏi của người dùng: ${opts.question}\nHãy quan sát ảnh và trả lời theo đúng kho tư liệu chuẩn.`
    : "Hãy nhận diện vật thể/chi tiết chính trong ảnh và giải thích ngắn gọn theo kho tư liệu chuẩn Huế.";

  const beat1Signal = opts.signal
    ? AbortSignal.any([
        opts.signal,
        AbortSignal.timeout(opts.beat1TimeoutMs ?? 15000),
      ])
    : AbortSignal.timeout(opts.beat1TimeoutMs ?? 15000);

  const splitter = new MetaStreamSplitter();
  const beat1Payload = {
    system_instruction: {
      parts: [{ text: buildBeat1SystemPrompt(siteBundle.name, knowledgeText) }],
    },
    contents: [
      {
        role: "user",
        parts: [
          { inline_data: { mime_type: "image/jpeg", data: opts.jpeg } },
          { text: userPrompt },
        ],
      },
    ],
    generationConfig: { temperature: 0.2, maxOutputTokens: 700 },
  };

  for await (const chunk of streamer(opts.apiKey, model, beat1Payload, beat1Signal)) {
    if (chunk.text) {
      const out = splitter.push(chunk.text);
      if (out) emit({ type: "beat1_delta", text: out });
    }
  }
  const { trailingText, meta } = splitter.finish();
  if (trailingText) emit({ type: "beat1_delta", text: trailingText });

  const matchedSources: VisionSource[] = [];
  const seenLabels = new Set<string>();
  for (const id of meta.matchedDocIds) {
    const doc = docById.get(id);
    if (!doc) continue;
    for (const s of doc.sources) {
      const key = `${s.label}|${s.url ?? ""}`;
      if (seenLabels.has(key)) continue;
      seenLabels.add(key);
      matchedSources.push({ label: s.label, url: s.url, tier: doc.tier });
    }
  }

  const willSearch =
    meta.coverage !== "full" &&
    !!meta.openSearchQuery &&
    !opts.signal?.aborted;

  emit({
    type: "beat1_done",
    coverage: meta.coverage,
    matchedDocIds: meta.matchedDocIds,
    sources: matchedSources,
    willSearch,
  });

  if (!willSearch || !meta.openSearchQuery) return;

  emit({ type: "beat2_start", query: meta.openSearchQuery });

  const beat2Timeout = AbortSignal.timeout(opts.beat2TimeoutMs ?? 10000);
  const beat2Signal = opts.signal
    ? AbortSignal.any([opts.signal, beat2Timeout])
    : beat2Timeout;

  const beat2Payload = {
    system_instruction: {
      parts: [{ text: buildBeat2SystemPrompt(siteBundle.name, avoidErrors) }],
    },
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Truy vấn cần tìm thêm trên web: ${meta.openSearchQuery}${opts.question ? `\nCâu hỏi gốc của du khách: ${opts.question}` : ""}`,
          },
        ],
      },
    ],
    tools: [{ google_search: {} }],
    generationConfig: { temperature: 0.2, maxOutputTokens: 500 },
  };

  const webSources: VisionSource[] = [];
  const seenUrls = new Set<string>();
  try {
    for await (const chunk of streamer(opts.apiKey, model, beat2Payload, beat2Signal)) {
      if (chunk.text) emit({ type: "beat2_delta", text: chunk.text });
      for (const s of chunk.groundingSources ?? []) {
        if (s.url && !seenUrls.has(s.url)) {
          seenUrls.add(s.url);
          webSources.push(s);
        }
      }
    }
    emit({ type: "beat2_done", sources: webSources });
  } catch (err) {
    const timedOut = beat2Timeout.aborted;
    emit({
      type: "beat2_done",
      sources: webSources,
      timedOut,
      error: timedOut
        ? "Hết thời gian tải nguồn mở."
        : err instanceof Error
          ? err.message
          : "Không tải được nguồn mở lúc này.",
    });
  }
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 2,
  idleTimeoutMillis: 5000,
  connectionTimeoutMillis: 8000,
});
pool.on("error", () => console.error("Vision DB pool error"));

const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const secure = !!process.env.VERCEL || process.env.NODE_ENV === "production";
const cookieName = secure ? "__Host-soan" : "soan";

type Req = IncomingMessage & { body?: unknown };

async function readJsonBody(req: Req, limit = 460000) {
  if (!req.headers["content-type"]?.startsWith("application/json")) {
    throw Object.assign(new Error("Cần JSON"), { code: 415 });
  }
  if (req.body !== undefined) return req.body;
  let s = "";
  for await (const chunk of req) {
    s += chunk;
    if (s.length > limit) {
      throw Object.assign(new Error("Ảnh vượt quá dung lượng cho phép."), {
        code: 413,
      });
    }
  }
  try {
    return JSON.parse(s);
  } catch {
    throw Object.assign(new Error("JSON không hợp lệ."), { code: 400 });
  }
}

function todayVietnamDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
}

export default async function visionHandler(req: Req, res: ServerResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ error: "Sai phương thức." }));
  }
  if (
    req.headers.origin &&
    req.headers.origin !==
      (secure ? "https://" : "http://") + req.headers.host
  ) {
    res.statusCode = 403;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ error: "Sai nguồn yêu cầu." }));
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (process.env.AI_VISION_ENABLED === "false" || !apiKey) {
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    return res.end(
      JSON.stringify({ error: "Tính năng soi ảnh AI chưa được bật." }),
    );
  }

  let parsed: z.infer<typeof requestSchema>;
  try {
    parsed = requestSchema.parse(await readJsonBody(req));
  } catch (err) {
    const code =
      (err as { code?: number }).code ?? (err instanceof z.ZodError ? 400 : 400);
    res.statusCode = code;
    res.setHeader("Content-Type", "application/json");
    return res.end(
      JSON.stringify({
        error:
          err instanceof z.ZodError
            ? "Dữ liệu ảnh hoặc câu hỏi không hợp lệ."
            : (err as Error).message,
      }),
    );
  }

  // Step 0: Fast DB session, whitelist, quota & anti-spoiler check, then release DB immediately.
  const token = hash(
    req.headers.cookie
      ?.split(/; */)
      .find((s) => s.startsWith(cookieName + "="))
      ?.slice(cookieName.length + 1) ?? "",
  );

  let pendingStationIds: string[] = ALL_STATION_IDS;
  let db: pg.PoolClient | undefined;
  try {
    db = await pool.connect();
    const session = (
      await db.query(
        "SELECT trip, slot FROM sessions WHERE token=$1 AND expires>now()",
        [token],
      )
    ).rows[0];
    if (!session) {
      res.statusCode = 401;
      res.setHeader("Content-Type", "application/json");
      return res.end(
        JSON.stringify({ error: "Cần vào chuyến đi để dùng tính năng soi ảnh." }),
      );
    }

    const allowedTrips = (process.env.AI_ALLOWED_TRIPS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (allowedTrips.length > 0 && !allowedTrips.includes(session.trip)) {
      res.statusCode = 403;
      res.setHeader("Content-Type", "application/json");
      return res.end(
        JSON.stringify({ error: "Chuyến đi này chưa bật tính năng soi ảnh AI." }),
      );
    }

    const dailyLimit = Number(process.env.AI_VISION_DAILY_LIMIT) || 40;
    const rateKey = hash(`vision:${session.trip}:${todayVietnamDate()}`);
    const hits = (
      await db.query(
        `INSERT INTO rate_limits VALUES($1,1,now()+interval '24 hours')
         ON CONFLICT(key) DO UPDATE SET
           hits=case when rate_limits.expires<=now() then 1 else rate_limits.hits+1 end,
           expires=case when rate_limits.expires<=now() then excluded.expires else rate_limits.expires end
         RETURNING hits`,
        [rateKey],
      )
    ).rows[0].hits;
    if (hits > dailyLimit) {
      res.statusCode = 429;
      res.setHeader("Content-Type", "application/json");
      return res.end(
        JSON.stringify({
          error: `Đã đạt giới hạn ${dailyLimit} lượt soi ảnh hôm nay.`,
        }),
      );
    }

    const resolvedRows = (
      await db.query(
        "SELECT station FROM station_progress WHERE trip=$1 AND (state->>'stampedBy' IS NOT NULL OR (state->'playerStatus'->>'p1'='failed' AND state->'playerStatus'->>'p2'='failed'))",
        [session.trip],
      )
    ).rows;
    const resolvedSet = new Set(resolvedRows.map((r) => r.station as string));
    pendingStationIds = ALL_STATION_IDS.filter((id) => !resolvedSet.has(id));
  } catch (err) {
    console.error("Vision pre-check failed", (err as Error).name);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    return res.end(
      JSON.stringify({ error: "Không thể xác thực phiên làm việc." }),
    );
  } finally {
    db?.release();
  }

  // Open SSE stream AFTER releasing Postgres connection.
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  const abortController = new AbortController();
  req.on("close", () => abortController.abort());

  const writeEvent = (ev: VisionEvent) => {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(ev)}\n\n`);
    }
  };

  try {
    await runVisionTwoBeat(
      {
        siteId: parsed.siteId,
        jpeg: parsed.jpeg,
        question: parsed.question,
        pendingStationIds,
        apiKey,
        model: process.env.GEMINI_VISION_MODEL || DEFAULT_MODEL,
        signal: abortController.signal,
      },
      writeEvent,
    );
  } catch (err) {
    if (!abortController.signal.aborted) {
      console.error("Vision stream error", (err as Error).message);
      writeEvent({
        type: "error",
        message: "Không thể phân tích ảnh lúc này. Vui lòng thử lại.",
      });
    }
  } finally {
    if (!res.writableEnded) res.end();
  }
}
