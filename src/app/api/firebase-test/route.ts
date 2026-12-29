
import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";

export async function GET() {
  try {
    await db.collection("projects").limit(1).get();

    return NextResponse.json({
      success: true,
      message: "Firebase connected successfully!",
    });
  } catch (error) {
    console.error("Firebase connection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Firebase connection failed.",
      },
      { status: 500 }
    );
  }
}
