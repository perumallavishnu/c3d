import "server-only";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";

// Two buckets of files:
//  - "public": product and banner photos, served to everyone.
//  - "private": customer 3D models. Only the owner of the quote and admins can download them.
// Local disk in development; any S3-compatible store (Cloudflare R2 has 10 GB free) in production.

const s3Enabled = () => Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID);
let client: S3Client | null = null;
function s3() {
  client ??= new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
  });
  return client;
}

const LOCAL_ROOT = path.join(process.cwd(), "storage");

export async function putFile(scope: "public" | "private", ext: string, bytes: Buffer, contentType: string) {
  const key = `${scope}/${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${ext}`;
  if (s3Enabled()) {
    await s3().send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: key, Body: bytes, ContentType: contentType }));
  } else {
    const full = path.join(LOCAL_ROOT, key);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, bytes);
  }
  return key;
}

export async function getFile(key: string): Promise<Buffer> {
  if (!/^(public|private)\/\d{4}-\d{2}\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/.test(key)) throw new Error("Bad key");
  if (s3Enabled()) {
    const out = await s3().send(new GetObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: key }));
    return Buffer.from(await out.Body!.transformToByteArray());
  }
  return readFile(path.join(LOCAL_ROOT, key));
}

/** URL for a public image key. */
export function publicUrl(key: string) {
  if (s3Enabled() && process.env.S3_PUBLIC_URL) return `${process.env.S3_PUBLIC_URL.replace(/\/$/, "")}/${key}`;
  return `/api/files/${key}`;
}

// Magic-byte checks so a renamed .exe cannot pass as a photo.
export function sniffImage(b: Buffer): { ext: string; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", type: "image/png" };
  if (b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP") return { ext: "webp", type: "image/webp" };
  return null;
}

export function sniffModel(name: string, b: Buffer): { ext: string; type: string } | null {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (ext === "stl") {
    const head = b.subarray(0, 5).toString("ascii").toLowerCase();
    if (head === "solid" || b.length >= 84) return { ext: "stl", type: "model/stl" };
  }
  if (ext === "3mf" && b[0] === 0x50 && b[1] === 0x4b) return { ext: "3mf", type: "model/3mf" }; // zip
  if (ext === "obj" && /^[\x09\x0a\x0d\x20-\x7e]*$/.test(b.subarray(0, 512).toString("latin1"))) return { ext: "obj", type: "model/obj" };
  if ((ext === "step" || ext === "stp") && b.subarray(0, 13).toString("ascii") === "ISO-10303-21;") return { ext: "step", type: "model/step" };
  return null;
}
