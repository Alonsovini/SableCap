/** Envia media/ para o armazenamento de objetos pela API S3 (Supabase Storage ou Cloudflare R2). */
import { config } from "dotenv";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const here = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(here, "../../../.env") });
const MEDIA_DIR = resolve(here, "../../../media");
const TYPES: Record<string, string> = {
  ".mp4": "video/mp4", ".jpg": "image/jpeg", ".webp": "image/webp", ".png": "image/png",
};

async function main() {
  const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
  if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    throw new Error("Preencha as variáveis S3_* no .env da raiz.");
  }
  const s3 = new S3Client({
    endpoint: S3_ENDPOINT, region: S3_REGION || "auto", forcePathStyle: true,
    credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
  });
  const files = (readdirSync(MEDIA_DIR, { recursive: true }) as string[])
    .map((f) => f.split("\\").join("/"))
    .filter((f) => TYPES[extname(f)] && !f.endsWith(".part.mp4"));
  let sent = 0;
  for (const f of files) {
    try {
      await s3.send(new HeadObjectCommand({ Bucket: S3_BUCKET, Key: f }));
      continue;
    } catch {
      /* ainda não está no bucket: envia */
    }
    await s3.send(
      new PutObjectCommand({
        Bucket: S3_BUCKET, Key: f, Body: readFileSync(join(MEDIA_DIR, f)), ContentType: TYPES[extname(f)],
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    sent++;
    console.log(`enviado ${f}`);
  }
  console.log(`${sent} enviados, ${files.length - sent} já estavam no bucket.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
