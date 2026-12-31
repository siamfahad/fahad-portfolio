
import { NextRequest, NextResponse } from "next/server";

import { verifySession } from "@/lib/auth";

import {
  getAllProjects,
  createProject,
  type ProjectInput,
} from "@/lib/projects";

// Retrieve all projects
export async function GET() {
  try {
    if (!(await verifySession())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const projects = await getAllProjects();

    return NextResponse.json(
      {
        success: true,
        projects,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Fetch projects error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve projects.",
      },
      { status: 500 }
    );
  }
}

// Create a new project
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

    const body = await request.json().catch(() => null);

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof body.title !== "string" ||
      !body.title.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Project title is required.",
        },
        { status: 400 }
      );
    }

    const input: ProjectInput = {
      title: body.title,
      slug: body.slug || "",
      category: body.category || "",
      tagline: body.tagline || "",
      description: body.description || "",
      technologies: body.technologies || [],
      features: body.features || [],
      githubUrl: body.githubUrl || "",
      liveUrl: body.liveUrl || "",
      coverImage: body.coverImage || "",
      videoUrl: body.videoUrl || "",
      videoCaptionsUrl: body.videoCaptionsUrl || "",
      images: body.images || [],
      year: body.year || "",
      featured: body.featured === true,
      published: body.published === true,
      order: body.order ?? 0,
    };

    const project = await createProject(input);

    return NextResponse.json(
      {
        success: true,
        message: "Project created successfully.",
        project,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create project error:", error);

    const message =
      error instanceof Error ? error.message : "";

    if (
      [
        "Project title is required.",
        "Invalid project slug.",
        "Invalid URL.",
        "A project with this slug already exists.",
      ].includes(message)
    ) {
      return NextResponse.json(
        { success: false, message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create project.",
      },
      { status: 500 }
    );
  }
}
