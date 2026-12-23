import pg from "pg";
import { readdir, readFile } from "node:fs/promises";
const connectionString = process.env.DATABASE_URL_UNPOOLED;
if (
  !connectionString ||
  new URL(connectionString).hostname.includes("-pooler.")
)
  throw Error("Cần DATABASE_URL_UNPOOLED");
const db = new pg.Client({ connectionString });
await db.connect();
try {
  await db.query("BEGIN");
  await db.query("SELECT pg_advisory_xact_lock(79580)");
  await db.query(
    "CREATE TABLE IF NOT EXISTS migrations (name text primary key)",
  );
  for (const file of (await readdir("migrations"))
    .filter((f) => /^\d+\.sql$/.test(f))
    .sort()) {
    if (
      (
        await db.query(
          "INSERT INTO migrations VALUES($1) ON CONFLICT DO NOTHING",
          [file],
        )
      ).rowCount
    ) {
      await db.query(await readFile("migrations/" + file, "utf8"));
      console.log("Applied", file);
    }
  }
  await db.query("COMMIT");
} finally {
  await db.end();
}
