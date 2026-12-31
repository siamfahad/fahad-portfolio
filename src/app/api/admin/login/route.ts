import { isTrustedOrigin } from "@/lib/security";

import { NextRequest, NextResponse } from "next/server";

import {
  verifyPasscode,
  createSession,
} from "@/lib/auth";

import {
  reserveLoginAttempt,
  resetLoginAttempts,
} from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  if (process.env.PORTFOLIO_ADMIN_ENABLED !== "true" || process.env.PORTFOLIO_DATA_ENABLED !== "true") return NextResponse.json({success:false,message:"Admin access is disabled until new credentials are configured."},{status:503});
  try {
    if (!isTrustedOrigin(request)) {
      return NextResponse.json(
        { success: false, message: "Forbidden." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    const passcode = body?.passcode;

    if (
      typeof passcode !== "string" ||
      !passcode ||
      passcode.length > 128
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid passcode.",
        },
        { status: 400 }
      );
    }

    const attempt = await reserveLoginAttempt();

    if (!attempt.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many attempts. Try again later.",
          retryAfter: attempt.retryAfter,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(attempt.retryAfter),
          },
        }
      );
    }

    if (!verifyPasscode(passcode)) {
      return NextResponse.json(
        {
          success: false,
          message: "Incorrect passcode.",
          remainingAttempts: attempt.remainingAttempts,
        },
        { status: 401 }
      );
    }

    await resetLoginAttempts();
    await createSession();

    return NextResponse.json({
      success: true,
      message: "Access granted.",
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to authenticate.",
      },
      { status: 500 }
    );
  }
}
