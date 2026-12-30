
import "server-only";

const TOKEN = process.env.GITHUB_TOKEN;
const OWNER = process.env.GITHUB_OWNER;
const REPO = process.env.GITHUB_REPO;
const BRANCH = process.env.GITHUB_BRANCH || "main";
const STORAGE_PATH =
  process.env.GITHUB_STORAGE_PATH || "storage/projects";

function getConfig() {
  if (!TOKEN || !OWNER || !REPO) {
    throw new Error("Missing GitHub environment variables.");
  }

  return { TOKEN, OWNER, REPO };
}

function getPath(project: string, filename: string) {
  if (!/^[a-z0-9-]+$/.test(project)) {
    throw new Error("Invalid project slug.");
  }

  if (!/^[a-zA-Z0-9_-]+\.webp$/.test(filename)) {
    throw new Error("Invalid image filename.");
  }

  return `${STORAGE_PATH}/${project}/${filename}`;
}

async function githubRequest(
  path: string,
  method = "GET",
  body?: object
) {
  const { TOKEN, OWNER, REPO } = getConfig();

  const response = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/contents/${path}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    }
  );

  return response;
}

// Generate a public image URL
export function getImageUrl(
  project: string,
  filename: string
) {
  const path = getPath(project, filename);

  return `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${path}`;
}

// Get an existing file's SHA
async function getFileSha(path: string) {
  const response = await githubRequest(
    `${path}?ref=${encodeURIComponent(BRANCH)}`
  );

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(
      `GitHub file lookup failed: ${response.status}`
    );
  }

  const data = await response.json();

  return data.sha as string;
}

// Upload or replace an image
export async function uploadImage(
  project: string,
  filename: string,
  buffer: Buffer
) {
  const path = getPath(project, filename);
  const sha = await getFileSha(path);

  const response = await githubRequest(path, "PUT", {
    message: `CMS: Upload ${project}/${filename}`,
    content: buffer.toString("base64"),
    branch: BRANCH,
    ...(sha ? { sha } : {}),
  });

  if (!response.ok) {
    throw new Error(
      `GitHub upload failed: ${response.status}`
    );
  }

  return {
    success: true,
    path,
    url: getImageUrl(project, filename),
  };
}

// Delete an image
export async function deleteImage(
  project: string,
  filename: string
) {
  const path = getPath(project, filename);
  const sha = await getFileSha(path);

  if (!sha) {
    return {
      success: true,
      message: "Image already removed.",
    };
  }

  const response = await githubRequest(path, "DELETE", {
    message: `CMS: Delete ${project}/${filename}`,
    sha,
    branch: BRANCH,
  });

  if (!response.ok) {
    throw new Error(
      `GitHub deletion failed: ${response.status}`
    );
  }

  return { success: true };
}
