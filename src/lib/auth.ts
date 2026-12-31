
import "server-only";

import {
  createHmac,
  timingSafeEqual,
  randomBytes,
  createHash,
} from "node:crypto";

import { cookies } from "next/headers";
import { connection } from "next/server";

const COOKIE_NAME = "fahad_admin_session";

const SESSION_DURATION = Number(
  process.env.ADMIN_SESSION_DURATION || 86400
);

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) {
    throw new Error("Invalid ADMIN_SESSION_SECRET.");
  }

  return secret;
}

function secureCompare(a: string, b: string) {
  const first = createHash("sha256").update(a).digest();
  const second = createHash("sha256").update(b).digest();

  return timingSafeEqual(first, second);
}

// Verify the admin passcode
export function verifyPasscode(passcode: string) {
  const expected = process.env.ADMIN_PASSCODE;

  if ((process.env.PORTFOLIO_ADMIN_ENABLED !== "true" || process.env.PORTFOLIO_DATA_ENABLED !== "true") || !expected || typeof passcode !== "string") {
    return false;
  }

  return secureCompare(passcode, expected);
}

// Sign a session token
function signToken(payload: string) {
  return createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
}

// Create a new session
export async function createSession() {
  const expiresAt = Date.now() + SESSION_DURATION * 1000;

  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      expiresAt,
      nonce: randomBytes(16).toString("hex"),
    })
  ).toString("base64url");

  const signature = signToken(payload);
  const token = `${payload}.${signature}`;

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_DURATION,
  });

  return true;
}

// Verify the current session
export async function verifySession() {
  if ((process.env.PORTFOLIO_ADMIN_ENABLED !== "true" || process.env.PORTFOLIO_DATA_ENABLED !== "true")) return false;
  // Ensure authentication runs at request time.
  // Required for Next.js Cache Components.
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return false;

  try {
    const parts = token.split(".");

    if (parts.length !== 2) return false;

    const [payload, signature] = parts;

    if (!payload || !signature) return false;

    const expectedSignature = signToken(payload);

    if (!secureCompare(signature, expectedSignature)) {
      return false;
    }

    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    if (session.role !== "admin") return false;

    if (
      typeof session.expiresAt !== "number" ||
      !Number.isFinite(session.expiresAt) ||
      session.expiresAt <= Date.now()
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

// Destroy the current browser session
export async function destroySession() {
  const cookieStore = await cookies();

  cookieStore.delete(COOKIE_NAME);
}

// Protect private server operations
export async function requireAdmin() {
  const authorized = await verifySession();

  if (!authorized) {
    throw new Error("Unauthorized");
  }

  return true;
}
