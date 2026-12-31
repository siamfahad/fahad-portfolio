// Shared, deliberately narrow URL validation: no HTML embeds or executable URLs.
export function isWalkthroughUrl(value: string): boolean {
  if (/^\/videos\/[a-z0-9-]+\/[a-z0-9-]+\.(mp4|webm)$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && /\.(mp4|webm)$/i.test(url.pathname);
  } catch { return false; }
}
