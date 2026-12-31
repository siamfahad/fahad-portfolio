
import "server-only";

import { getDb } from "@/lib/firebase";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_MS = 30 * 60 * 1000;

const ref = () => getDb()
  .collection("_security")
  .doc("admin_login");

export async function reserveLoginAttempt() {
  return getDb().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref());
    const data = snapshot.data();

    const now = Date.now();

    const lockedUntil = Number(
      data?.lockedUntil || 0
    );

    if (lockedUntil > now) {
      return {
        allowed: false,
        retryAfter: Math.ceil(
          (lockedUntil - now) / 1000
        ),
        remainingAttempts: 0,
      };
    }

    let attempts = Number(data?.attempts || 0);
    let windowStart = Number(
      data?.windowStart || now
    );

    if (
      lockedUntil > 0 ||
      now - windowStart >= WINDOW_MS
    ) {
      attempts = 0;
      windowStart = now;
    }

    attempts += 1;

    const newLockedUntil =
      attempts >= MAX_ATTEMPTS
        ? now + LOCKOUT_MS
        : 0;

    transaction.set(ref(), {
      attempts,
      windowStart,
      lockedUntil: newLockedUntil,
      updatedAt: now,
    });

    return {
      allowed: true,
      retryAfter: 0,
      remainingAttempts: Math.max(
        0,
        MAX_ATTEMPTS - attempts
      ),
    };
  });
}

export async function resetLoginAttempts() {
  await ref().delete();
}
