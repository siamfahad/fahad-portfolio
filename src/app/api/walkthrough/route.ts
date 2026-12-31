import { NextRequest } from "next/server";

// GitHub serves release downloads as application/octet-stream with attachment.
// Stream only this portfolio's public MP4 assets, preserving byte ranges so Safari can seek.
const RELEASE_ROOT = "https://github.com/siamfahad/fahad-portfolio/releases/download/portfolio-media/";
const ASSET_HOSTS = new Set(["release-assets.githubusercontent.com", "objects.githubusercontent.com", "github-releases.githubusercontent.com"]);
const safeName = /^[A-Za-z0-9][A-Za-z0-9._-]{0,150}\.mp4$/i;

async function serve(request: NextRequest, head: boolean) {
  const name = request.nextUrl.searchParams.get("name") || "";
  if (!safeName.test(name)) return new Response("Invalid walkthrough", { status: 400 });
  const range = request.headers.get("range");
  if (range && !/^bytes=(?:\d+-\d*|-\d+)$/.test(range)) return new Response("Invalid byte range", { status: 416 });
  const headers = new Headers({ "Accept-Encoding": "identity" });
  if (range) headers.set("Range", range);
  const ifRange = request.headers.get("if-range");
  if (ifRange) headers.set("If-Range", ifRange);
  let url = RELEASE_ROOT + encodeURIComponent(name);
  try {
    for (let i = 0; i < 4; i++) {
      const response = await fetch(url, { method: head ? "HEAD" : "GET", headers, redirect: "manual", cache: "no-store", signal: request.signal });
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get("location");
        if (!location) break;
        const next = new URL(location, url);
        if (next.protocol !== "https:" || next.username || next.password || next.port || !ASSET_HOSTS.has(next.hostname)) break;
        await response.body?.cancel();
        url = next.href;
        continue;
      }
      if (response.status !== 200 && response.status !== 206 && response.status !== 416) {
        await response.body?.cancel();
        return new Response("Walkthrough unavailable", { status: response.status === 404 ? 404 : 502 });
      }
      const result = new Headers({
        "Content-Type": "video/mp4",
        "Content-Disposition": "inline",
        "Accept-Ranges": "bytes",
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      });
      for (const key of ["content-length", "content-range", "etag", "last-modified"]) {
        const value = response.headers.get(key);
        if (value) result.set(key, value);
      }
      return new Response(head ? null : response.body, { status: response.status, headers: result });
    }
  } catch { /* do not expose GitHub redirect URLs */ }
  return new Response("Walkthrough unavailable", { status: 502 });
}

export async function GET(request: NextRequest) { return serve(request, false); }
export async function HEAD(request: NextRequest) { return serve(request, true); }
