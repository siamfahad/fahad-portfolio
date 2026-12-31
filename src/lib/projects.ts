
import "server-only";

import { isWalkthroughUrl } from "@/lib/media";
import { getDb } from "@/lib/firebase";
import { requireAdmin } from "@/lib/auth";
import { randomUUID } from "node:crypto";

export interface ProjectImage {
  id: string;
  url: string;
  path: string;
  alt: string;
}

export interface ProjectInput {
  title: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  technologies: string[];
  features: string[];
  githubUrl: string;
  liveUrl: string;
  coverImage: string;
  videoUrl?: string;
  videoCaptionsUrl?: string;
  images: ProjectImage[];
  year: string;
  featured: boolean;
  published: boolean;
  order: number;
}

export interface Project extends ProjectInput {
  id: string;
  createdAt: number;
  updatedAt: number;
}

const projects = () => getDb().collection("projects");

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";

  return value.trim().slice(0, maxLength);
}

function cleanList(value: unknown) {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().slice(0, 300))
    .filter(Boolean)
    .slice(0, 50);
}

function cleanUrl(value: unknown) {
  const text = cleanText(value, 2000);

  if (!text) return "";

  try {
    const url = new URL(text);

    if (url.protocol !== "https:") {
      throw new Error("Only HTTPS URLs are allowed.");
    }

    return url.toString();
  } catch {
    throw new Error("Invalid URL.");
  }
}

export function generateSlug(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

function validateProject(input: ProjectInput): ProjectInput {
  const title = cleanText(input.title, 150);

  if (!title) {
    throw new Error("Project title is required.");
  }

  const slug = generateSlug(cleanText(input.slug, 100) || title);

  if (!slug) {
    throw new Error("Invalid project slug.");
  }

  const images = Array.isArray(input.images)
    ? input.images.filter(image => image && typeof image === "object").slice(0, 30).map((image) => ({
        id: cleanText(image.id, 100) || randomUUID(),
        url: cleanUrl(image.url),
        path: cleanText(image.path, 500),
        alt: cleanText(image.alt, 300),
      }))
    : [];

  const videoUrl = cleanText(input.videoUrl, 2000);
  if (videoUrl && !isWalkthroughUrl(videoUrl)) throw new Error("Invalid URL.");
  const videoCaptionsUrl = cleanText(input.videoCaptionsUrl, 2000);
  if (videoCaptionsUrl && !/^\/videos\/[a-z0-9-]+\/[a-z0-9-]+\.vtt$/.test(videoCaptionsUrl)) throw new Error("Invalid URL.");

  return {
    title,
    slug,
    category: cleanText(input.category, 100),
    tagline: cleanText(input.tagline, 300),
    description: cleanText(input.description, 20000),
    technologies: cleanList(input.technologies),
    features: cleanList(input.features),
    githubUrl: cleanUrl(input.githubUrl),
    liveUrl: cleanUrl(input.liveUrl),
    coverImage: cleanUrl(input.coverImage),
    videoUrl,
    videoCaptionsUrl,
    images,
    year: cleanText(input.year, 20),
    featured: input.featured === true,
    published: input.published === true,
    order: Number.isFinite(input.order)
      ? Math.max(0, Math.floor(input.order))
      : 0,
  };
}

// Public: published projects only
export async function getPublishedProjects(): Promise<Project[]> {
  const snapshot = await projects()
    .where("published", "==", true)
    .get();

  return snapshot.docs
    .map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }) as Project)
    .sort((a, b) => a.order - b.order);
}

// Public: individual published project
export async function getPublishedProject(
  slug: string
): Promise<Project | null> {
  const snapshot = await projects()
    .where("slug", "==", slug)
    .where("published", "==", true)
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];

  return {
    ...doc.data(),
    id: doc.id,
  } as Project;
}

// Admin: retrieve all projects
export async function getAllProjects(): Promise<Project[]> {
  await requireAdmin();

  const snapshot = await projects().get();

  return snapshot.docs
    .map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }) as Project)
    .sort((a, b) => a.order - b.order);
}

// Admin: retrieve one project
export async function getProject(
  id: string
): Promise<Project | null> {
  await requireAdmin();

  const snapshot = await projects().doc(id).get();

  if (!snapshot.exists) return null;

  return {
    ...snapshot.data(),
    id: snapshot.id,
  } as Project;
}

// Admin: create project
export async function createProject(
  input: ProjectInput
): Promise<Project> {
  await requireAdmin();

  const data = validateProject(input);
  const ref = projects().doc();
  const now = Date.now();

  const project: Project = {
    ...data,
    id: ref.id,
    createdAt: now,
    updatedAt: now,
  };

  await getDb().runTransaction(async (transaction) => {
    const existing = await transaction.get(
      projects().where("slug", "==", data.slug).limit(1)
    );

    if (!existing.empty) {
      throw new Error("A project with this slug already exists.");
    }

    transaction.set(ref, project);
  });

  return project;
}

// Admin: update project
export async function updateProject(
  id: string,
  input: Partial<ProjectInput>
): Promise<Project> {
  await requireAdmin();

  const ref = projects().doc(id);

  return getDb().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);

    if (!snapshot.exists) {
      throw new Error("Project not found.");
    }

    const current = snapshot.data() as Project;

    const data = validateProject({
      ...current,
      ...input,
    });

    const existing = await transaction.get(
      projects().where("slug", "==", data.slug)
    );

    if (existing.docs.some((doc) => doc.id !== id)) {
      throw new Error("A project with this slug already exists.");
    }

    const updated: Project = {
      ...data,
      id,
      createdAt: current.createdAt,
      updatedAt: Date.now(),
    };

    transaction.set(ref, updated, { merge: true });

    return updated;
  });
}

// Admin: publish or unpublish
export async function setProjectPublished(
  id: string,
  published: boolean
) {
  return updateProject(id, { published });
}

// Admin: delete project
export async function deleteProject(id: string) {
  await requireAdmin();

  await projects().doc(id).delete();

  return { success: true };
}

// Admin: dashboard statistics
export async function getProjectStats() {
  const all = await getAllProjects();

  return {
    total: all.length,
    published: all.filter((p) => p.published).length,
    drafts: all.filter((p) => !p.published).length,
    featured: all.filter((p) => p.featured).length,
    media: all.reduce(
      (total, project) =>
        total +
        project.images.length +
        (project.coverImage ? 1 : 0),
      0
    ),
  };
}
