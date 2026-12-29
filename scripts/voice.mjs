import fs from "node:fs";
import { dirname, join } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const pilot = ["tm-05", "dn-02", "kd-02", "ls-03", "ls-05"];
const hash = (x) => createHash("sha256").update(x).digest("hex");
function requireOk(ok, msg) {
  if (!ok) throw Error(msg);
}
export function catalog() {
  const dir = "docs/thuyet-minh/dot-27/";
  const csv = fs.readFileSync(dir + "97/tts_scripts.csv", "utf8");
  requireOk(
    fs
      .readFileSync(dir + "SHA256SUMS", "utf8")
      .includes(hash(csv) + "  97/tts_scripts.csv"),
    "Sai phiên bản CSV",
  );
  // Frozen exporter quotes every field. Narrations contain no double quotes.
  const rows = [
    ...csv.matchAll(
      /^"([^"]+)","([^"]+)","([^"]+)","(audio\/[a-z0-9-]+\/[a-z0-9-]+\.mp3)","([^"]+)","(\d+)","[^"]+"\r?$/gm,
    ),
  ].map(([, site, id, title, file, text, n]) => {
    requireOk(text.length === Number(n), id);
    return { site, id, title, file, text };
  });
  requireOk(
    rows.length === 97 && new Set(rows.map((r) => r.id)).size === 97,
    "CSV thiếu trạm",
  );
  return rows;
}
export function voiceId(voices, id) {
  const found = voices.filter(
    (v) => v.name.normalize("NFC").trim() === "Diệu Ly" && (!id || v.id === id),
  );
  requireOk(
    found.length === 1 && found[0].id,
    "Không xác định được đúng một giọng Diệu Ly. Kiểm tra Mã API trong Studio.",
  );
  return found[0].id;
}
import { Mp3Encoder } from "@breezystack/lamejs";
export function encodeAudio(b) {
  if (b.toString("ascii", 0, 4) !== "RIFF") return b;
  requireOk(
    b.toString("ascii", 8, 12) === "WAVE" &&
      b.readUInt16LE(20) === 1 &&
      b.readUInt16LE(22) === 1 &&
      b.readUInt16LE(34) === 16,
    "Cần WAV PCM mono 16 bit",
  );
  let i = 12;
  while (i + 8 <= b.length && b.toString("ascii", i, i + 4) !== "data") {
    const len = b.readUInt32LE(i + 4);
    i += 8 + len + (len % 2);
  }
  const length = b.readUInt32LE(i + 4);
  requireOk(
    length % 2 === 0 && i + 8 + length <= b.length,
    "WAV thiếu dữ liệu",
  );
  const samples = new Int16Array(b.buffer, b.byteOffset + i + 8, length / 2);
  const encoder = new Mp3Encoder(1, b.readUInt32LE(24), 128);
  const chunks = [];
  for (let j = 0; j < samples.length; j += 1152)
    chunks.push(
      Buffer.from(encoder.encodeBuffer(samples.subarray(j, j + 1152))),
    );
  chunks.push(Buffer.from(encoder.flush()));
  return Buffer.concat(chunks);
}
export function inspect(file, row, analyze) {
  const tmp = file + "." + randomUUID() + ".wav";
  try {
    requireOk(
      /MPG3|\.mp3|MPEG.*Layer 3/i.test(
        execFileSync("afinfo", [file], { encoding: "utf8" })
          .split("File type ID:")
          .at(-1)
          .split("\n")[0],
      ),
      "Sai định dạng MP3",
    );
    execFileSync("afconvert", [
      "-f",
      "WAVE",
      "-d",
      "LEI16",
      "-c",
      "1",
      file,
      tmp,
    ]);
    const b = fs.readFileSync(tmp),
      rate = b.readUInt32LE(24);
    let i = 12;
    while (i + 8 <= b.length && b.toString("ascii", i, i + 4) !== "data") {
      const len = b.readUInt32LE(i + 4);
      i += 8 + len + (len % 2);
    }
    const n = b.readUInt32LE(i + 4) / 2;
    requireOk(
      n > rate && i + 8 + n * 2 <= b.length,
      "Audio quá ngắn hoặc hỏng",
    );
    let power = 0,
      quiet = 0,
      longest = 0,
      clips = 0;
    for (let j = 0; j < n; j++) {
      const x = Math.abs(b.readInt16LE(i + 8 + j * 2));
      power += x * x;
      if (x >= 32767) clips++;
      quiet = x < 104 ? quiet + 1 : 0;
      longest = Math.max(longest, quiet);
    }
    requireOk(power > 0, "Audio im lặng");
    return {
      ...analyze?.(b.subarray(i + 8, i + 8 + n * 2), rate),
      bytes: fs.statSync(file).size,
      seconds: +(n / rate).toFixed(2),
      wordsPerMinute: Math.round(
        (row.text.trim().split(/\s+/).length * 60 * rate) / n,
      ),
      rmsDb: +(10 * Math.log10(power / n / 32768 ** 2)).toFixed(1),
      quietSeconds: +(longest / rate).toFixed(2),
      clips,
    };
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}
export async function render(row, body, api, root = ".voice", check = inspect) {
  const file = join(root, row.file),
    state = file + ".json";
  fs.mkdirSync(dirname(file), { recursive: true });
  const fingerprint = hash(JSON.stringify(body));
  let job = { fingerprint, key: randomUUID(), started: Date.now() };
  if (fs.existsSync(state)) job = JSON.parse(fs.readFileSync(state));
  requireOk(
    job.fingerprint === fingerprint,
    "Cấu hình khác lần trước. Kiểm tra " + state,
  );
  if (fs.existsSync(file)) {
    requireOk(
      job.sha256 === hash(fs.readFileSync(file)),
      "Kiểm tra lại " + file,
    );
    return "Đã có " + file;
  }
  const save = () => {
    fs.writeFileSync(state + ".tmp", JSON.stringify(job, null, 2));
    fs.renameSync(state + ".tmp", state);
  };
  let result;
  if (!job.jobId) {
    requireOk(
      Date.now() - job.started < 86400000,
      "Hết thời hạn chống gửi trùng. Đối chiếu Studio.",
    );
    save();
    result = await api("tts", body, job.key);
    requireOk(result.jobId, "Thiếu jobId");
    job.jobId = result.jobId;
    save();
  }
  for (let k = 0; k < 180; k++) {
    if (result?.status === "completed" && result.audioUrl) {
      const url = new URL(result.audioUrl);
      requireOk(url.protocol === "https:", "URL tải không hợp lệ");
      const res = await fetch(url, {
        signal: AbortSignal.timeout(60000),
        redirect: "error",
      });
      requireOk(res.ok, "Lỗi tải MP3");
      const buf = encodeAudio(Buffer.from(await res.arrayBuffer()));
      const tmp = file + ".part.mp3";
      fs.writeFileSync(tmp, buf);
      job.metrics = check(tmp, row);
      job.sha256 = hash(buf);
      save();
      fs.renameSync(tmp, file);
      return job.metrics;
    }
    requireOk(
      !["failed", "cancelled", "canceled", "error"].includes(result?.status),
      "Kiểm tra job " + job.jobId,
    );
    if (result) await sleep(3000);
    result = await api("tts/" + encodeURIComponent(job.jobId));
  }
  throw Error("Chạy lại để tiếp tục kiểm tra job");
}
export function productionCatalog() {
  const rows = catalog();
  // Bản nghe đã duyệt sau khi khóa CSV Đợt 20.
  rows.find((row) => row.id === "ls-03").text = fs
    .readFileSync("docs/thuyet-minh/ls-03-take2.txt", "utf8")
    .trim();
  return rows;
}
export function retakes() {
  const openings = {
    "dn-06": "Dưới mái điện Thái Hòa, thơ và tranh nằm bên nhau. Mỗi bài thơ chữ Hán lại đi cùng một bức tranh.",
    "td-05": "Giữa khu vườn bên hồ là điện Hòa Khiêm. Những ngày rời hoàng cung về đây, vua Tự Đức vẫn lo việc triều chính tại ngôi điện này.",
  };
  return productionCatalog().filter(r => Object.hasOwn(openings, r.id)).map(r => ({
    ...r, text: [openings[r.id], ...r.text.split(/\r?\n\r?\n/).slice(1)].join("\n\n"),
  }));
}

async function main([cmd, arg, flag]) {
  if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
  const retry = cmd === "batch" && arg === "--retakes";
  const museum = cmd === "batch" && arg === "--museum";
  const tuDuc = cmd === "batch" && arg === "--tu-duc";
  const rows = museum
    ? Object.entries(JSON.parse(fs.readFileSync("docs/thuyet-minh/bao-tang-100.json", "utf8")))
        .map(([id, text]) => ({ id, text, file: "museum/" + id + ".mp3" }))
    : tuDuc
      ? Object.entries(JSON.parse(fs.readFileSync("docs/thuyet-minh/tu-duc-103.json", "utf8")))
          .map(([id, text]) => ({ id, text, file: "tu-duc/" + id + ".mp3" }))
      : retry
        ? retakes()
        : productionCatalog(),
    sample = museum || tuDuc ? rows : pilot.map((id) => rows.find((r) => r.id === id));
  const key = process.env.VIENEU_API_KEY;
  async function api(path, body, id) {
    const res = await fetch("https://api.vieneu.io/api/v1/" + path, {
      method: body ? "POST" : "GET",
      redirect: "error",
      signal: AbortSignal.timeout(30000),
      headers: {
        ...(path === "engines" ? {} : { Authorization: "Bearer " + key }),
        ...(body
          ? { "Content-Type": "application/json", "Idempotency-Key": id }
          : {}),
      },
      body: JSON.stringify(body),
    });
    requireOk(res.ok, path + " HTTP " + res.status);
    return res.json();
  }
  if (cmd === "verify") {
    const list = arg === "--all" ? rows : arg ? rows.filter((r) => r.id === arg) : sample;
    requireOk(list.length, "Sai mã trạm");
    let count = 0;
    for (const r of list) {
      const file = ".voice/" + r.file;
      if (!fs.existsSync(file)) continue;
      requireOk(
        JSON.parse(fs.readFileSync(file + ".json")).sha256 ===
          hash(fs.readFileSync(file)),
        file,
      );
      console.log(r.id, inspect(file, r));
      count++;
    }
    console.log(count + "/" + list.length + " MP3");
    requireOk(count === list.length, "Chưa đủ file");
    return;
  }
  const offline = cmd === "estimate" && arg === "--offline";
  const rates = offline
    ? { globalMultiplier: 1, engines: [{ key: "v4", billingMultiplier: 1.2 }] }
    : await api("engines");
  const rate =
    rates.globalMultiplier *
    rates.engines.find((e) => e.key === "v4")?.billingMultiplier;
  requireOk(Number.isFinite(rate) && rate > 0, "Thiếu đơn giá");
  const cost = (list) =>
    list.reduce((n, r) => n + Math.ceil(r.text.length * rate), 0);
  console.log(
    offline ? "Tham khảo" : "Hiện tại",
    rate,
    "token/ký tự, làm tròn lên từng bài",
  );
  console.table(
    (retry ? [rows] : [sample.slice(0, 1), sample, rows.slice(0, 67), rows]).map((list) => ({
      articles: list.length,
      chars: list.reduce((n, r) => n + r.text.length, 0),
      tokens: cost(list),
    })),
  );
  if (cmd === "estimate") return;
  requireOk(key, "Thiếu VIENEU_API_KEY trong .env.local");
  const balance = await api("balance");
  const available = balance.spendableTokens ?? balance.remaining;
  console.log("Tổng token còn lại", balance.totalRemainingTokens ?? balance.plan?.remainingTokens ?? "chưa rõ");
  if (balance.plan?.dailyRemaining != null) {
    console.log("Hạn mức ngày còn lại", balance.plan.dailyRemaining);
    if (balance.plan.dailyResetAt)
      console.log("Làm mới hạn mức ngày (giờ Việt Nam)", new Date(balance.plan.dailyResetAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }));
  }
  console.log("Có thể dùng ngay", available);
  const voice = voiceId(
    (await api("voices?engine=v4")).voices,
    process.env.VIENEU_VOICE_ID,
  );
  console.log("Diệu Ly", voice);
  if (cmd === "check") return;
  if (cmd === "batch") {
    requireOk((!arg || retry || museum || tuDuc) && !flag && voice === "dieu-ly" && rate <= 1.2, "Kiểm tra lại cấu hình sản xuất");
    const root = retry ? ".voice/take2" : ".voice";
    const lock = ".voice/render.lock";
    fs.mkdirSync(".voice", { recursive: true });
    fs.writeFileSync(lock, String(process.pid), { flag: "wx" });
    try {
      const body = r => ({ text: r.text, voiceId: voice, engine: "v4", speed: 1 });
      const existing = r => fs.existsSync(join(root, r.file));
      for (const r of rows.filter(existing)) await render(r, body(r), api, root);
      const missing = rows.filter(r => !existing(r));
      console.log("Đã có", rows.length - missing.length, "Còn thiếu", missing.length, cost(missing), "token");
      let budget = available;
      for (const r of missing) {
        const state = join(root, r.file) + ".json";
        const resume = fs.existsSync(state) && JSON.parse(fs.readFileSync(state)).jobId;
        if (!resume) {
          if (cost([r]) > budget) continue;
          const b = await api("balance");
          budget = Math.min(budget, b.spendableTokens ?? b.remaining, b.plan?.dailyRemaining ?? Infinity);
          requireOk(Number.isFinite(budget), "Không đọc được hạn mức");
          if (cost([r]) > budget) continue;
          budget -= cost([r]);
        }
        const metrics = await render(r, body(r), api, root);
        console.log(r.id, metrics.seconds, "s", budget, "token dự toán còn lại");
      }
      const left = rows.filter(r => !existing(r));
      console.log(rows.length - left.length, "/" + rows.length + " MP3. Còn thiếu", left.map(r => r.id).join(", "), cost(left), "token");
    } finally {
      fs.unlinkSync(lock);
    }
    return;
  }
  const list =
    cmd === "pilot"
      ? sample
      : cmd === "generate"
        ? rows.filter((r) => r.id === arg && pilot.includes(arg))
        : [];
  requireOk(list.length, "Chỉ tạo 5 bài thử Đợt 21");
  if (arg !== "tm-05") {
    requireOk(
      [arg, flag].includes("--heard-austin") &&
        fs.existsSync(".voice/" + sample[0].file),
      "Nghe tm-05 trước rồi thêm --heard-austin",
    );
  }
  const pending = list.filter(
    (r) =>
      !fs.existsSync(".voice/" + r.file) &&
      !fs.existsSync(".voice/" + r.file + ".json"),
  );
  requireOk(cost(pending) <= available, "Vượt số token có thể dùng ngay. Kiểm tra hạn mức ngày và tổng số dư.");
  fs.mkdirSync(".voice", { recursive: true });
  const lock = ".voice/render.lock";
  fs.writeFileSync(lock, String(process.pid), { flag: "wx" });
  try {
    for (const r of list)
      console.log(
        r.id,
        await render(
          r,
          { text: r.text, voiceId: voice, engine: "v4", speed: 1 },
          api,
        ),
      );
  } finally {
    fs.unlinkSync(lock);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
