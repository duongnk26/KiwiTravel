// Read-only reconciliation after a storage or database interruption.
import { S3Client, paginateListObjectsV2 } from "@aws-sdk/client-s3";
import pg from "pg";

const {
  DATABASE_URL_UNPOOLED: connectionString,
  PHOTO_ENDPOINT: endpoint,
  PHOTO_KEY: accessKeyId,
  PHOTO_SECRET: secretAccessKey,
} = process.env;
if (!connectionString || !endpoint || !accessKeyId || !secretAccessKey)
  throw Error("Cần DATABASE_URL_UNPOOLED và cấu hình PHOTO_* cùng môi trường.");
const client = new S3Client({
  endpoint,
  credentials: { accessKeyId, secretAccessKey },
  region: "ap-southeast-1",
  forcePathStyle: true,
});
const db = new pg.Client({ connectionString });
await db.connect();
try {
  const { rows } = await db.query(
    "SELECT trip,slot,id FROM photos WHERE NOT deleted",
  );
  const missing = new Set(
    rows.flatMap(({ trip, slot, id }) => {
      const base = trip + "/" + slot + "/" + id;
      return [base + ".jpg", base + ".thumb.jpg"];
    }),
  );
  const unmatched = [];
  let originalBytes = 0,
    thumbBytes = 0;
  for await (const page of paginateListObjectsV2(
    { client },
    { Bucket: "memories" },
  )) {
    for (const { Key, Size } of page.Contents ?? []) {
      if (
        !Key ||
        !/^[\da-f-]{36}\/p[12]\/[\da-f-]{36}(\.thumb)?\.jpg$/i.test(Key)
      )
        continue;
      if (!missing.delete(Key)) unmatched.push(Key);
      if (Key.endsWith(".thumb.jpg")) thumbBytes += Size;
      else originalBytes += Size;
    }
  }
  console.log(
    JSON.stringify(
      {
        active: rows.length,
        originalBytes,
        thumbBytes,
        missing: [...missing],
        unmatched,
      },
      null,
      2,
    ),
  );
} finally {
  client.destroy();
  await db.end();
}
