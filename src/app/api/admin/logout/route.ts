
import { NextRequest, NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    if (
      request.headers.get("origin") !==
      request.nextUrl.origin
    ) {
      return NextResponse.json(
        { success: false, message: "Forbidden." },
        { status: 403 }
      );
    }

    await destroySession();

    return NextResponse.json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Logout failed.",
      },
      { status: 500 }
    );
  }
}
