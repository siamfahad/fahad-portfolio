
import "server-only";
import type { NextRequest } from "next/server";

function normalizeOrigin(value: string): string | null {
  try {
    const url = new URL(value.trim());

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>();

  function add(value?: string) {
    if (!value) return;

    const origin = normalizeOrigin(value);

    if (origin) {
      origins.add(origin);
    }
  }

  // Local development
  if (process.env.NODE_ENV === "development") {
    add("http://localhost:3000");
    add("http://127.0.0.1:3000");
  }

  // Custom domains and development tunnels
  const configuredOrigins = (
    process.env.ADMIN_ALLOWED_ORIGINS || ""
  ).split(",");

  configuredOrigins.forEach(add);

  // Current Vercel deployment
  if (process.env.VERCEL_URL) {
    add(`https://${process.env.VERCEL_URL}`);
  }

  // Vercel production domain
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    add(
      `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    );
  }

  // Vercel branch deployment
  if (process.env.VERCEL_BRANCH_URL) {
    add(`https://${process.env.VERCEL_BRANCH_URL}`);
  }

  return origins;
}

export function isTrustedOrigin(
  request: NextRequest
): boolean {
  const origin = request.headers.get("origin");

  if (!origin || origin === "null") {
    return false;
  }

  const normalized = normalizeOrigin(origin);

  if (!normalized) {
    return false;
  }

  return getAllowedOrigins().has(normalized);
}
