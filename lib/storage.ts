import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getStore } from "@netlify/blobs";

const STORE_NAME = "ydf-uploads";

function usesNetlifyBlobs(): boolean {
  return Boolean(process.env.NETLIFY_BLOBS_CONTEXT) || process.env.NETLIFY === "true";
}

function localDir(): string {
  return path.resolve(process.env.UPLOAD_DIR || "./data/uploads");
}

function safeKey(key: string): string {
  const base = path.basename(key);
  if (!/^[a-zA-Z0-9._-]+$/.test(base)) throw new Error("Invalid file key.");
  return base;
}

function blobStore() {
  return getStore({ name: STORE_NAME, consistency: "strong" });
}

export async function putUpload(key: string, data: Buffer, contentType: string): Promise<void> {
  const cleanKey = safeKey(key);
  if (usesNetlifyBlobs()) {
    const store = blobStore();
    await store.set(cleanKey, new Blob([new Uint8Array(data)], { type: contentType }), { metadata: { contentType } });
    return;
  }
  const dir = localDir();
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, cleanKey), data);
}

export async function getUpload(key: string): Promise<{ data: Buffer; contentType: string } | null> {
  let cleanKey: string;
  try {
    cleanKey = safeKey(key);
  } catch {
    return null;
  }
  if (usesNetlifyBlobs()) {
    const store = blobStore();
    const result = await store.get(cleanKey, { type: "arrayBuffer" });
    if (!result) return null;
    const meta = await store.getMetadata(cleanKey).catch(() => null);
    const contentType = (meta?.metadata?.contentType as string | undefined) ?? "application/octet-stream";
    return { data: Buffer.from(result), contentType };
  }
  try {
    const data = await readFile(path.join(localDir(), cleanKey));
    const ext = path.extname(cleanKey).toLowerCase();
    const contentType =
      ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : ext === ".gif" ? "image/gif" : "image/jpeg";
    return { data, contentType };
  } catch {
    return null;
  }
}

export async function deleteUpload(key: string): Promise<void> {
  const cleanKey = safeKey(key);
  if (usesNetlifyBlobs()) {
    const store = blobStore();
    await store.delete(cleanKey);
    return;
  }
  try {
    await unlink(path.join(localDir(), cleanKey));
  } catch {
    // Missing local file is fine.
  }
}
