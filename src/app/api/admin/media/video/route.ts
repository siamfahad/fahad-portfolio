import { NextRequest, NextResponse } from "next/server";
import { randomUUID, randomBytes, createHash, createCipheriv, createDecipheriv } from "node:crypto";
import { verifySession } from "@/lib/auth";
import { isTrustedOrigin } from "@/lib/security";
import { getDb } from "@/lib/firebase";

const MAX = 50_000_000;
const PART = 800_000; // safely below Firestore's 1 MiB document limit
const CHUNK = PART * 3; // under Vercel's request-body limit
const TTL = 30 * 60_000;
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
type Upload = { id: string; size: number; received: number; expires: number; state: "uploading" | "finalizing" };
const validId = (v: string | null): v is string => !!v && /^[a-f0-9-]{36}$/.test(v);
const mp4 = (b: Buffer) => b.length > 16 && b.subarray(4, 8).toString() === "ftyp";
// Temporary data is encrypted with the server-only session secret, never a client credential.
function partKey() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) throw new Error("Upload encryption unavailable.");
  return createHash("sha256").update("portfolio-video-chunks:v1:" + secret).digest();
}
function seal(bytes: Buffer, partId: string) {
  const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", partKey(), iv);
  cipher.setAAD(Buffer.from(partId));
  const encrypted = Buffer.concat([cipher.update(bytes), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]);
}
function unseal(bytes: Buffer, partId: string) {
  const decipher = createDecipheriv("aes-256-gcm", partKey(), bytes.subarray(0, 12));
  decipher.setAAD(Buffer.from(partId));
  decipher.setAuthTag(bytes.subarray(12, 28));
  return Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]);
}


function refs() {
  const db = getDb();
  return { db, current: db.collection("portfolioVideoUploads").doc("current"), chunks: db.collection("portfolioVideoUploadChunks") };
}
async function cleanup(id: string) {
  const { db, current, chunks } = refs();
  // At most 63 temporary documents. Delete only this upload's parts.
  const batch = db.batch();
  for (let i = 0; i < Math.ceil(MAX / PART); i++) batch.delete(chunks.doc(id + "_" + i));
  await batch.commit();
  await db.runTransaction(async t => {
    const doc = await t.get(current);
    if (doc.data()?.id === id) t.delete(current);
  });
}
async function publishVideo(bytes: Buffer) {
  const token = process.env.GITHUB_TOKEN, owner = process.env.GITHUB_OWNER, repo = process.env.GITHUB_REPO;
  if (!token || !owner || !repo) throw new Error("GitHub storage is not configured.");
  const branch = process.env.GITHUB_BRANCH || "main";
  const headers = { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json" };
  const api = `https://api.github.com/repos/${owner}/${repo}`;
  let release = await fetch(api + "/releases/tags/portfolio-media", { headers, cache: "no-store" });
  if (release.status === 404) {
    release = await fetch(api + "/releases", { method: "POST", headers, body: JSON.stringify({ tag_name: "portfolio-media", target_commitish: branch, name: "Portfolio media", draft: false, prerelease: false }) });
    if (release.status === 422) release = await fetch(api + "/releases/tags/portfolio-media", { headers, cache: "no-store" });
  }
  if (!release.ok) throw new Error("Unable to access the GitHub media release.");
  const result = await release.json();
  if (!Number.isSafeInteger(result.id)) throw new Error("Invalid GitHub media release.");
  const name = randomUUID() + ".mp4";
  const response = await fetch(`https://uploads.github.com/repos/${owner}/${repo}/releases/${result.id}/assets?name=${name}`, {
    method: "POST", headers: { ...headers, "Content-Type": "video/mp4", "Content-Length": String(bytes.length) }, body: new Uint8Array(bytes),
  });
  if (!response.ok) throw new Error("GitHub video upload failed (HTTP " + response.status + ").");
  const asset = await response.json();
  if (typeof asset.browser_download_url !== "string" || !asset.browser_download_url.startsWith("https://github.com/")) throw new Error("GitHub returned an invalid video URL.");
  return asset.browser_download_url as string;
}

export async function POST(r: NextRequest) {
  if (!await verifySession()) return fail("Unauthorized", 401);
  if (!isTrustedOrigin(r)) return fail("Forbidden", 403);
  const action = r.nextUrl.searchParams.get("action"), id = r.nextUrl.searchParams.get("id");
  try {
    const { db, current, chunks } = refs();
    if (action === "start") {
      const body = await r.json().catch(() => null);
      const size = body?.size;
      if (!Number.isSafeInteger(size) || size < 17 || size > MAX) return fail("MP4 videos must be 50 MB or smaller.", 413);
      if (!process.env.GITHUB_TOKEN || !process.env.GITHUB_OWNER || !process.env.GITHUB_REPO) return fail("GitHub storage is not configured.", 503);
      const nextId = randomUUID();
      const previousId = await db.runTransaction(async t => {
        const old = (await t.get(current)).data() as Upload | undefined;
        if (old?.state === "finalizing" && old.expires > Date.now()) return null;
        t.set(current, { id: nextId, size, received: 0, state: "uploading", expires: Date.now() + TTL } satisfies Upload);
        return old?.id ?? "";
      });
      if (previousId === null) return fail("Another video is being finalized. Try again shortly.", 409);
      if (previousId && validId(previousId)) await cleanup(previousId);
      return NextResponse.json({ id: nextId, chunkSize: CHUNK });
    }
    if (!validId(id)) return fail("Invalid upload session.");
    if (action === "chunk") {
      const offset = Number(r.nextUrl.searchParams.get("offset"));
      if (!Number.isSafeInteger(offset) || offset < 0 || offset % CHUNK !== 0 || offset >= MAX || Number(r.headers.get("content-length") || 0) > CHUNK) return fail("Invalid upload chunk.");
      const bytes = Buffer.from(await r.arrayBuffer());
      if (!bytes.length || bytes.length > CHUNK || (offset === 0 && !mp4(bytes))) return fail("Select a valid MP4 video.");
      const accepted = await db.runTransaction(async t => {
        const u = (await t.get(current)).data() as Upload | undefined;
        if (!u || u.id !== id || u.state !== "uploading" || u.expires < Date.now()) return false;
        if (offset !== u.received || bytes.length !== Math.min(CHUNK, u.size - offset)) return false;
        for (let at = 0; at < bytes.length; at += PART) {
          const partId = id + "_" + (offset + at) / PART;
          t.set(chunks.doc(partId), { bytes: seal(bytes.subarray(at, at + PART), partId) });
        }
        t.update(current, { received: offset + bytes.length, expires: Date.now() + TTL });
        return true;
      });
      return accepted ? NextResponse.json({ received: offset + bytes.length }) : fail("Upload session expired or chunk was out of order. Please retry.", 409);
    }
    if (action === "cancel") {
      const allowed = await db.runTransaction(async t => {
        const u = (await t.get(current)).data() as Upload | undefined;
        if (u?.id !== id || u.state !== "uploading") return false;
        t.delete(current); return true;
      });
      if (allowed) await cleanup(id);
      return NextResponse.json({ cancelled: allowed });
    }
    if (action === "finish") {
      const u = await db.runTransaction(async t => {
        const v = (await t.get(current)).data() as Upload | undefined;
        if (!v || v.id !== id || v.state !== "uploading" || v.expires < Date.now() || v.received !== v.size) return null;
        t.update(current, { state: "finalizing", expires: Date.now() + TTL });
        return v;
      });
      if (!u) return fail("Video upload is incomplete. Please retry.", 409);
      try {
        const docs = await db.getAll(...Array.from({ length: Math.ceil(u.size / PART) }, (_, i) => chunks.doc(id + "_" + i)));
        const parts = docs.map(d => {
          const bytes = d.data()?.bytes;
          if (!(bytes instanceof Uint8Array)) throw new Error("Missing video data.");
          return unseal(Buffer.from(bytes), d.id);
        });
        const bytes = Buffer.concat(parts);
        if (bytes.length !== u.size || bytes.length > MAX || !mp4(bytes)) return fail("Video validation failed.");
        const url = await publishVideo(bytes);
        return NextResponse.json({ url });
      } catch (e) {
        return fail(e instanceof Error && /^(GitHub|Unable to access|Invalid GitHub|Missing video)/.test(e.message) ? e.message : "Unable to finalize video. Please retry.", 502);
      } finally {
        await cleanup(id).catch(() => { /* next upload can clear leftover temporary parts */ });
      }
    }
    return fail("Invalid upload action.");
  } catch {
    return fail("Video upload failed. Please retry.", 500);
  }
}
