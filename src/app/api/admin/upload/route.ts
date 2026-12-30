
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

import { verifySession } from "@/lib/auth";
import { uploadImage } from "@/lib/github";

const MAX_FILE_SIZE = 4 * 1024 * 1024;

const ALLOWED_FORMATS = [
  "jpeg",
  "png",
  "webp",
  "avif",
];

export async function POST(request: NextRequest) {
  try {
    if (!(await verifySession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    if (
      request.headers.get("origin") !==
      request.nextUrl.origin
    ) {
      return NextResponse.json(
        { success: false, message: "Forbidden." },
        { status: 403 }
      );
    }

    const formData = await request.formData();

    const file = formData.get("file");
    const project = formData.get("project");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "No image provided." },
        { status: 400 }
      );
    }

    if (
      typeof project !== "string" ||
      !/^[a-z0-9-]{1,100}$/.test(project)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid project slug." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "Image must be between 1 byte and 4 MB.",
        },
        { status: 413 }
      );
    }

    const buffer = Buffer.from(
      await file.arrayBuffer()
    );

    const image = sharp(buffer, {
      limitInputPixels: 40000000,
    });

    const metadata = await image.metadata();

    if (
      !metadata.format ||
      !ALLOWED_FORMATS.includes(metadata.format)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported image format.",
        },
        { status: 400 }
      );
    }

    // Convert and compress the image
    const { data, info } = await image
      .rotate()
      .resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: 85,
        effort: 5,
      })
      .toBuffer({ resolveWithObject: true });

    const id = randomUUID();
    const filename = `${id}.webp`;

    const uploaded = await uploadImage(
      project,
      filename,
      data
    );

    return NextResponse.json({
      success: true,
      message: "Image uploaded successfully.",
      image: {
        id,
        url: uploaded.url,
        path: uploaded.path,
        alt: file.name.replace(/\.[^.]+$/, ""),
        width: info.width,
        height: info.height,
        originalSize: file.size,
        compressedSize: data.length,
        compression: Math.round(
          (1 - data.length / file.size) * 100
        ),
      },
    });
  } catch (error) {
    console.error("Image upload error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process or upload image.",
      },
      { status: 500 }
    );
  }
}
