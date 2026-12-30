
import { NextRequest, NextResponse } from "next/server";

import { verifySession } from "@/lib/auth";

import {
  getProject,
  updateProject,
  deleteProject,
} from "@/lib/projects";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function validId(id: string) {
  return /^[a-zA-Z0-9_-]{1,100}$/.test(id);
}

function unauthorized() {
  return NextResponse.json(
    {
      success: false,
      message: "Unauthorized.",
    },
    { status: 401 }
  );
}

function forbidden() {
  return NextResponse.json(
    {
      success: false,
      message: "Forbidden.",
    },
    { status: 403 }
  );
}

function invalidId() {
  return NextResponse.json(
    {
      success: false,
      message: "Invalid project ID.",
    },
    { status: 400 }
  );
}

function notFound() {
  return NextResponse.json(
    {
      success: false,
      message: "Project not found.",
    },
    { status: 404 }
  );
}

// Retrieve a single project
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    if (!(await verifySession())) {
      return unauthorized();
    }

    const { id } = await context.params;

    if (!validId(id)) return invalidId();

    const project = await getProject(id);

    if (!project) return notFound();

    return NextResponse.json(
      {
        success: true,
        project,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Fetch project error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve project.",
      },
      { status: 500 }
    );
  }
}

// Update a project
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    if (!(await verifySession())) {
      return unauthorized();
    }

    if (
      request.headers.get("origin") !==
      request.nextUrl.origin
    ) {
      return forbidden();
    }

    const { id } = await context.params;

    if (!validId(id)) return invalidId();

    const body = await request.json().catch(() => null);

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid project data.",
        },
        { status: 400 }
      );
    }

    const project = await updateProject(id, body);

    return NextResponse.json({
      success: true,
      message: "Project updated successfully.",
      project,
    });
  } catch (error) {
    console.error("Update project error:", error);

    const message =
      error instanceof Error ? error.message : "";

    if (message === "Project not found.") {
      return notFound();
    }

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
        message: "Unable to update project.",
      },
      { status: 500 }
    );
  }
}

// Delete a project
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    if (!(await verifySession())) {
      return unauthorized();
    }

    if (
      request.headers.get("origin") !==
      request.nextUrl.origin
    ) {
      return forbidden();
    }

    const { id } = await context.params;

    if (!validId(id)) return invalidId();

    const project = await getProject(id);

    if (!project) return notFound();

    await deleteProject(id);

    return NextResponse.json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    console.error("Delete project error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete project.",
      },
      { status: 500 }
    );
  }
}
