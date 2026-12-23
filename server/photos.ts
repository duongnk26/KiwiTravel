import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import sharp from "sharp";
import { z } from "zod";
import type { PoolClient } from "pg";

const request = z.discriminatedUnion("op", [
  z.strictObject({ op: z.literal("list") }),
  z.strictObject({ op: z.enum(["get", "delete"]), id: z.uuid() }),
  z.strictObject({
    op: z.literal("put"),
    id: z.uuid(),
    station: z.string().max(32),
    jpeg: z.base64().max(400000),
  }),
]);
const visible =
  "(s.state->>'stampedBy' IS NOT NULL OR s.state->'playerStatus'->>$2='failed')";
export async function photos(
  db: PoolClient,
  trip: string,
  slot: string,
  input: unknown,
  fail: (code: number, msg: string) => never,
) {
  const b = request.parse(input);
  const {
    PHOTO_ENDPOINT: endpoint,
    PHOTO_KEY: accessKeyId,
    PHOTO_SECRET: secretAccessKey,
  } = process.env;
  if (!endpoint || !accessKeyId || !secretAccessKey)
    return fail(503, "Kho ảnh chưa được bật.");
  const client = new S3Client({
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
    region: "ap-southeast-1",
    forcePathStyle: true,
    maxAttempts: 1,
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
  const pins =
    "SELECT p.id,p.slot,p.station FROM photos p JOIN station_progress s USING(trip,station) WHERE p.trip=$1 AND NOT deleted AND " +
    visible;
  if (b.op === "list") return (await db.query(pins, [trip, slot])).rows;
  const options = { abortSignal: AbortSignal.timeout(6500) };
  const object = (owner: string) => ({
    Bucket: "memories",
    Key: trip + "/" + owner + "/" + b.id + ".jpg",
  });
  if (b.op === "get") {
    const pin = (await db.query(pins + " AND p.id=$3", [trip, slot, b.id]))
      .rows[0];
    if (!pin) return fail(404, "Không tìm thấy ảnh.");
    const file = await client.send(
      new GetObjectCommand(object(pin.slot)),
      options,
    );
    return { jpeg: await file.Body!.transformToString("base64") };
  }
  if (b.op === "delete") {
    const removed = await db.query(
      "UPDATE photos SET deleted=true WHERE trip=$1 AND slot=$2 AND id=$3 RETURNING id",
      [trip, slot, b.id],
    );
    if (!removed.rowCount) return fail(404, "Chỉ người ghim được xóa ảnh.");
    await client.send(new DeleteObjectCommand(object(slot)), options);
    return {};
  }
  if (b.op !== "put") return fail(400, "Sai thao tác");
  if (
    !(
      await db.query(
        "SELECT 1 FROM station_progress s WHERE trip=$1 AND station=$3 AND " +
          visible,
        [trip, slot, b.station],
      )
    ).rowCount
  )
    return fail(409, "Chờ đồng bộ kết quả trạm trước khi gửi ảnh.");
  const image = sharp(Buffer.from(b.jpeg, "base64"), {
    limitInputPixels: 2000000,
  });
  const meta = await image.metadata().catch(() => null);
  if (meta?.format !== "jpeg") return fail(400, "Ảnh không hợp lệ.");
  const Body = await image
    .rotate()
    .resize(1280, 1280, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer()
    .catch(() => null);
  if (!Body || Body.length > 300000) return fail(413, "Hãy chọn ảnh nhỏ hơn.");
  await db.query("SELECT pg_advisory_xact_lock(79582)");
  const prev = (
    await db.query(
      "SELECT deleted,station FROM photos WHERE trip=$1 AND slot=$2 AND id=$3",
      [trip, slot, b.id],
    )
  ).rows[0];
  if (prev && !prev.deleted && prev.station === b.station) return {};
  if (
    prev ||
    (
      await db.query(
        "SELECT 1 FROM photos WHERE trip=$1 AND slot=$2 AND station=$3 AND NOT deleted",
        [trip, slot, b.station],
      )
    ).rowCount
  )
    return fail(409, "Ảnh đã thay đổi. Hãy bỏ ảnh chờ và chọn lại.");
  if (
    (await db.query("SELECT count(*)::int n FROM photos WHERE NOT deleted"))
      .rows[0].n >= 3000
  )
    return fail(507, "Kho ảnh đã đầy.");
  await db.query(
    "INSERT INTO photos(trip,slot,station,id) VALUES($1,$2,$3,$4)",
    [trip, slot, b.station, b.id],
  );
  await client.send(
    new PutObjectCommand({ ...object(slot), Body, ContentType: "image/jpeg" }),
    options,
  );
  return {};
}
