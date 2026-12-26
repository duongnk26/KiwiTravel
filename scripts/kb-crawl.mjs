import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WHITELIST_PATH = path.join(ROOT, "knowledge/sources-whitelist.json");
const RAW_DIR = path.join(ROOT, "knowledge/raw");

const HTML_ENTITIES = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&ndash;": "–",
  "&mdash;": "—",
  "&hellip;": "…",
  "&lsquo;": "‘",
  "&rsquo;": "’",
  "&ldquo;": "“",
  "&rdquo;": "”",
};

function decodeEntities(text) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) =>
      String.fromCodePoint(parseInt(h, 16)),
    )
    .replace(
      /&(?:nbsp|amp|lt|gt|quot|#39|apos|ndash|mdash|hellip|lsquo|rsquo|ldquo|rdquo);/g,
      (m) => HTML_ENTITIES[m] ?? m,
    );
}

function extractMainHtml(html) {
  const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1];
  if (article && article.length > 400) return article;
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (main && main.length > 400) return main;
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];
  return body ?? html;
}

function htmlToCleanText(html) {
  const main = extractMainHtml(html)
    .replace(
      /<(script|style|noscript|svg|iframe|nav|header|footer|aside|form|button)\b[^>]*>[\s\S]*?<\/\1>/gi,
      " ",
    )
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(?:br|\/p|\/div|\/li|\/h[1-6]|\/tr)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const decoded = decodeEntities(main);
  const lines = decoded
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length >= 25);

  const seen = new Set();
  const deduped = [];
  for (const line of lines) {
    if (seen.has(line)) continue;
    seen.add(line);
    deduped.push(line);
  }
  return deduped.join("\n").slice(0, 6000);
}

async function fetchOne(entry) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(entry.url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8",
      },
      redirect: "follow",
    });
    if (!res.ok) {
      return { id: entry.id, ok: false, status: res.status, error: `HTTP ${res.status}` };
    }
    const html = await res.text();
    const text = htmlToCleanText(html);
    if (text.length < 180) {
      return {
        id: entry.id,
        ok: false,
        status: res.status,
        error: `Extracted text too short (${text.length} chars)`,
      };
    }
    const record = {
      ...entry,
      fetchedAt: new Date().toISOString(),
      textLength: text.length,
      text,
    };
    fs.writeFileSync(
      path.join(RAW_DIR, `${entry.id}.json`),
      JSON.stringify(record, null, 2) + "\n",
    );
    return { id: entry.id, ok: true, status: res.status, textLength: text.length };
  } catch (err) {
    return {
      id: entry.id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  fs.mkdirSync(RAW_DIR, { recursive: true });
  const whitelist = JSON.parse(fs.readFileSync(WHITELIST_PATH, "utf8"));
  const results = [];
  for (const entry of whitelist.sources) {
    const r = await fetchOne(entry);
    results.push(r);
    const mark = r.ok ? "OK" : "FAIL";
    console.log(
      `[${mark}] ${entry.id} (${entry.siteId}) ${r.ok ? `${r.textLength} chars` : r.error}`,
    );
  }
  const okCount = results.filter((r) => r.ok).length;
  const report = {
    ranAt: new Date().toISOString(),
    total: results.length,
    succeeded: okCount,
    failed: results.length - okCount,
    results,
  };
  fs.writeFileSync(
    path.join(RAW_DIR, "report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(`\nCrawl complete: ${okCount}/${results.length} sources succeeded.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
