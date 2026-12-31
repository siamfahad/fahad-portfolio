
"use client";

import { useEffect, useState, useRef } from "react";
import type { FormEvent, ChangeEvent } from "react";
import PortfolioEditor, {uploadPortfolioMedia} from "@/components/sections/PortfolioEditor";
import type { Project, ProjectInput } from "@/lib/projects";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

import {
  LayoutDashboard,
  FolderKanban,
  Images,
  Globe,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  Loader2,
  Eye,
  EyeOff,
  GitBranch as Github,
  ArrowUpRight,
  Search,
  ShieldCheck,
  FileText,
  Star,
  Check,
  ImagePlus,
  Menu,
  BriefcaseBusiness,
  GraduationCap,
  Code2,
  MessageSquare,
  MessagesSquare,
  Settings2,
} from "lucide-react";

const emptyProject: ProjectInput = {
  title: "",
  slug: "",
  category: "",
  tagline: "",
  description: "",
  technologies: [],
  features: [],
  githubUrl: "",
  liveUrl: "",
  coverImage: "",
  videoUrl: "",
  videoCaptionsUrl: "",
  images: [],
  year: new Date().getFullYear().toString(),
  featured: false,
  published: false,
  order: 0,
};

const inputClass =
  "w-full rounded-xl border border-[#C5A7EC]/15 bg-[#171028] px-4 py-3.5 text-sm text-[#F4E9FF] outline-none transition-colors placeholder:text-[#847098] focus:border-[#C5A7EC]/60";

const labelClass =
  "mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#C5A7EC]";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export default function DashboardPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectInput>(emptyProject);

  const [technologiesText, setTechnologiesText] = useState("");
  const [featuresText, setFeaturesText] = useState("");

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [editorError, setEditorError] = useState("");
  const [notice, setNotice] = useState("");

  const [confirmation, setConfirmation] = useState<{
    title: string;
    description: string;
    button: string;
    danger: boolean;
    resolve: (confirmed: boolean) => void;
  } | null>(null);

  function confirmAction(options: {
    title: string;
    description: string;
    button: string;
    danger?: boolean;
  }): Promise<boolean> {
    return new Promise((resolve) => {
      setConfirmation({
        ...options,
        danger: options.danger ?? false,
        resolve,
      });
    });
  }

  function finishConfirmation(confirmed: boolean) {
    confirmation?.resolve(confirmed);
    setConfirmation(null);
  }

  useEffect(() => {
    if (!confirmation) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        confirmation?.resolve(false);
        setConfirmation(null);
      }
    }

    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", handleKey);
    };
  }, [confirmation]);

  const coverInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const workspaceScroll = useRef<HTMLElement>(null);

  useEffect(() => {
    workspaceScroll.current?.scrollTo({ top: 0 });
    if (window.innerWidth < 1024) window.scrollTo({ top: 0, behavior: "instant" });
  }, [activeTab]);

  // Authentication and project retrieval
  async function loadProjects() {
    const response = await fetch("/api/admin/projects", {
      cache: "no-store",
      credentials: "same-origin",
    });

    if (response.status === 401) {
      setAuthenticated(false);
      router.replace("/secret");
      return;
    }

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Unable to retrieve projects."
      );
    }

    setProjects(data.projects);
    setAuthenticated(true);
  }

  useEffect(() => {
    loadProjects()
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => {
      setNotice("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!editorOpen) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [editorOpen]);

  // Dashboard statistics
  const stats = [
    {
      label: "Total projects",
      value: projects.length,
      icon: FolderKanban,
    },
    {
      label: "Published",
      value: projects.filter((p) => p.published).length,
      icon: Globe,
    },
    {
      label: "Drafts",
      value: projects.filter((p) => !p.published).length,
      icon: FileText,
    },
    {
      label: "Media assets",
      value: projects.reduce(
        (total, p) =>
          total + p.images.length + (p.coverImage ? 1 : 0),
        0
      ),
      icon: Images,
    },
  ];

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = [
      project.title,
      project.category,
      project.tagline,
      ...project.technologies,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "published" && project.published) ||
      (filter === "drafts" && !project.published);

    return matchesSearch && matchesFilter;
  });

  // Open new project editor
  function newProject() {
    setEditingId(null);

    setForm({
      ...emptyProject,
      technologies: [],
      features: [],
      images: [],
      order:
        Math.max(0, ...projects.map((p) => p.order)) + 1,
    });

    setTechnologiesText("");
    setFeaturesText("");
    setEditorError("");
    setEditorOpen(true);
  }

  // Open existing project
  function editProject(project: Project) {
    setEditingId(project.id);
    setForm({ ...project });

    setTechnologiesText(
      project.technologies.join(", ")
    );

    setFeaturesText(
      project.features.join("\n")
    );

    setEditorError("");
    setEditorOpen(true);
  }

  function updateField<K extends keyof ProjectInput>(
    key: K,
    value: ProjectInput[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function closeEditor() {
    if (saving || uploading) return;

    setEditorOpen(false);
    setEditorError("");
  }

  // Save project
  async function saveProject(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving || uploading) return;

    setSaving(true);
    setEditorError("");

    try {
      const payload: ProjectInput = {
        ...form,
        slug: slugify(form.slug || form.title),
        technologies: technologiesText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        features: featuresText
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      const response = await fetch(
        editingId
          ? `/api/admin/projects/${editingId}`
          : "/api/admin/projects",
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to save project."
        );
      }

      setEditorOpen(false);

      setNotice(
        editingId
          ? "Project updated successfully."
          : "Project created successfully."
      );

      await loadProjects();
    } catch (err) {
      setEditorError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  // Upload images
  async function handleUpload(
    event: ChangeEvent<HTMLInputElement>,
    type: "cover" | "gallery"
  ) {
    const files = Array.from(event.target.files || []);

    event.target.value = "";

    if (!files.length || uploading) return;

    const slug = slugify(form.slug || form.title);

    if (!slug) {
      setEditorError(
        "Enter a project title before uploading images."
      );
      return;
    }

    setUploading(true);
    setEditorError("");

    try {
      for (const file of files) {
        if (file.size > 4 * 1024 * 1024) {
          throw new Error(
            `${file.name} exceeds the 4 MB upload limit.`
          );
        }

        const formData = new FormData();

        formData.append("file", file);
        formData.append("project", slug);

        const response = await fetch(
          "/api/admin/upload",
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Image upload failed."
          );
        }

        if (type === "cover") {
          updateField("coverImage", data.image.url);
        } else {
          setForm((previous) => ({
            ...previous,
            images: [
              ...previous.images,
              {
                id: data.image.id,
                url: data.image.url,
                path: data.image.path,
                alt: data.image.alt,
              },
            ],
          }));
        }
      }

      setNotice("Image uploaded successfully.");
    } catch (err) {
      setEditorError(
        err instanceof Error
          ? err.message
          : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  // Publish or unpublish
  async function togglePublished(project: Project) {
    const confirmed = await confirmAction({
      title: project.published
        ? "Move to drafts?"
        : "Ready to go live?",
      description: project.published
        ? '"' + project.title + '" will no longer appear on your public portfolio.'
        : '"' + project.title + '" will become visible to everyone visiting your portfolio once the public section is connected.',
      button: project.published
        ? "Unpublish project"
        : "Publish project",
      danger: false,
    });

    if (!confirmed) return;

    setBusyId(project.id);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/projects/${project.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            published: !project.published,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message);
      }

      await loadProjects();

      setNotice(
        project.published
          ? "Project moved to drafts."
          : "Project published."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update project."
      );
    } finally {
      setBusyId(null);
    }
  }

  // Delete project
  async function removeProject(project: Project) {
    const confirmed = await confirmAction({
      title: "Delete project?",
      description:
        '"' + project.title + '" will be permanently removed from your portfolio. Uploaded images will remain in GitHub.',
      button: "Delete project",
      danger: true,
    });

    if (!confirmed) return;

    setBusyId(project.id);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/projects/${project.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message);
      }

      await loadProjects();
      setNotice("Project deleted.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete project."
      );
    } finally {
      setBusyId(null);
    }
  }

  // Logout
  async function logout() {
    try {
      const response = await fetch(
        "/api/admin/logout",
        { method: "POST" }
      );

      if (!response.ok) {
        throw new Error("Unable to sign out.");
      }

      setAuthenticated(false);
      setProjects([]);
      router.replace("/secret");
      router.refresh();
    } catch {
      setError("Unable to sign out. Please try again.");
    }
  }

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Projects", icon: FolderKanban },
    { name: "Media library", icon: Images },
    { name: "Experience", icon: BriefcaseBusiness },
    { name: "Education", icon: GraduationCap },
    { name: "Skills", icon: Code2 },
    { name: "Resume", icon: FileText },
    { name: "Inquiries", icon: MessageSquare },
    { name: "Ask Siam", icon: MessagesSquare },
    { name: "Profile & SEO", icon: Settings2 },
  ];

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center gap-3 bg-[#171028] text-sm text-[#C5A7EC]">
        <Loader2 size={18} className="animate-spin" />
        Loading workspace...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-[#171028] text-[#C5A7EC]">
        <ShieldCheck size={32} strokeWidth={1} />
        <p className="text-sm">
          {error || "Verifying access..."}
        </p>
        <Link href="/secret" className="text-xs underline">
          Return to login
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-dvh bg-[#171028] text-[#F4E9FF] lg:h-dvh lg:overflow-hidden">

      <div className="flex min-h-dvh flex-col lg:h-dvh lg:min-h-0 lg:flex-row">

        {/* Sidebar */}
        <aside className="shrink-0 border-b border-[#C5A7EC]/20 bg-gradient-to-b from-[#27183e] to-[#1b112e] px-4 py-5 lg:flex lg:h-dvh lg:min-h-0 lg:w-[260px] lg:flex-col lg:border-b-0 lg:border-r lg:px-4 lg:py-6">

          <div className="flex shrink-0 items-center justify-between px-2">

            <div>
              <h1 className="text-3xl font-bold leading-[0.85] tracking-[-0.07em] text-[#C5A7EC]">
                FAHAD
                <span className="block">SIAM.</span>
              </h1>

              <p className="mt-4 text-[9px] uppercase tracking-[0.25em] text-[#AFA0C2]">
                Management studio
              </p>
            </div>

            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label={mobileMenu ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileMenu}
              aria-controls="dashboard-navigation"
              className="rounded-xl border border-[#C5A7EC]/20 p-2 text-[#E5D2FF] focus-visible:outline-2 focus-visible:outline-[#C5A7EC] lg:hidden"
            >
              {mobileMenu ? <X /> : <Menu />}
            </button>

          </div>

          <div id="dashboard-navigation" className={`${mobileMenu ? "flex" : "hidden"} mt-5 max-h-[62dvh] min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain pr-1 [scrollbar-width:thin] [scrollbar-color:#73549b_transparent] lg:mt-8 lg:flex lg:max-h-none`}>

            <p className="mb-3 shrink-0 px-3 text-[10px] font-medium uppercase tracking-[0.18em] text-[#C5A7EC]">
              Workspace
            </p>

            <nav aria-label="Dashboard sections" className="shrink-0 space-y-1">

              {navigation.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      setActiveTab(item.name);
                      setMobileMenu(false);
                    }}
                    aria-current={activeTab === item.name ? "page" : undefined}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#D6B8FF] ${
                      activeTab === item.name
                        ? "border-[#C5A7EC]/30 bg-[#A66AF0]/20 text-[#FAF3FF] shadow-[inset_3px_0_0_#D1A8FF]"
                        : "border-transparent text-[#C6B4D9] hover:border-[#C5A7EC]/10 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.7} className="shrink-0" />
                    {item.name}
                  </button>
                );
              })}

            </nav>

            <div className="mt-auto shrink-0 pt-6">

              <Link
                href="/"
                target="_blank"
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-[#BDAAD0] hover:text-[#F4E9FF]"
              >
                <Globe size={17} />
                View portfolio
                <ArrowUpRight size={14} className="ml-auto" />
              </Link>

              <button
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-[#BDAAD0] hover:text-red-300"
              >
                <LogOut size={17} />
                Sign out
              </button>

              <div className="mt-3 flex items-center gap-2 border-t border-[#C5A7EC]/15 px-3 pb-2 pt-4 text-[10px] text-[#C5A7EC]">
                <ShieldCheck size={14} />
                Authenticated
              </div>

            </div>

          </div>

        </aside>

        {/* Workspace */}
        <div className="min-w-0 flex-1 lg:flex lg:h-dvh lg:min-h-0 lg:flex-col">

          <header className="flex shrink-0 items-center justify-between border-b border-[#C5A7EC]/15 bg-[#1c122e] px-4 py-4 md:px-8">

            <p className="text-xs text-[#BDAAD0]">
              Workspace /{" "}
              <span className="text-[#F4E9FF]">
                {activeTab}
              </span>
            </p>

            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A7EC]/20 text-xs text-[#C5A7EC]">
              FS
            </div>

          </header>

          <section ref={workspaceScroll} className="min-w-0 px-4 py-8 md:px-8 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain [scrollbar-width:thin] [scrollbar-color:#73549b_transparent]">

            {activeTab === "Overview" && (
              <>
                <div className="mb-12">

                  <p className="mb-5 text-[10px] uppercase tracking-[0.35em] text-[#C5A7EC]">
                    Your digital workspace
                  </p>

                  <h2 className="text-[clamp(3rem,6vw,5.5rem)] font-medium leading-[0.95] tracking-[-0.07em]">
                    Welcome back,
                    <span className="block font-serif italic text-[#C5A7EC]">
                      Fahad.
                    </span>
                  </h2>

                </div>

                <div className="mb-14 grid grid-cols-2 gap-4 xl:grid-cols-4">

                  {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <div
                        key={stat.label}
                        className="rounded-2xl border border-[#C5A7EC]/10 bg-[#241735] p-5 md:p-6"
                      >
                        <div className="flex items-center justify-between gap-2">

                          <span className="text-xs text-[#BDAAD0]">
                            {stat.label}
                          </span>

                          <Icon
                            size={17}
                            className="text-[#C5A7EC]"
                          />

                        </div>

                        <p className="mt-6 text-5xl font-light tracking-[-0.06em]">
                          {String(stat.value).padStart(2, "0")}
                        </p>

                      </div>
                    );
                  })}

                </div>
              </>
            )}

            {error && (
              <div className="mb-6 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">
                {error}
              </div>
            )}

            {/* Projects */}
            {["Overview","Projects"].includes(activeTab) && (
              <>
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

                  <div>
                    <h3 className="text-3xl font-medium tracking-tight">
                      Your projects
                    </h3>

                    <p className="mt-2 text-xs text-[#BDAAD0]">
                      Manage your selected work.
                    </p>
                  </div>

                  <button
                    onClick={newProject}
                    className="flex items-center gap-3 rounded-full bg-[#F4E9FF] px-6 py-3.5 text-xs font-medium text-[#171028] transition-colors hover:bg-[#F0E9DF]"
                  >
                    <Plus size={17} />
                    New project
                  </button>

                </div>

                <div className="mb-8 flex flex-wrap gap-3">

                  <div className="flex min-w-[200px] flex-1 items-center gap-3 rounded-xl border border-[#C5A7EC]/15 px-4">

                    <Search size={17} className="text-[#AFA0C2]" />

                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search projects..."
                      className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-[#A18ABF]"
                    />

                  </div>

                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="rounded-xl border border-[#C5A7EC]/15 bg-[#191612] px-4 py-3 text-xs outline-none"
                  >
                    <option value="all">All projects</option>
                    <option value="published">Published</option>
                    <option value="drafts">Drafts</option>
                  </select>

                </div>

                {filteredProjects.length === 0 ? (
                  <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#C5A7EC]/20 bg-[#241735]/50 p-8 text-center">

                    <FolderKanban
                      size={38}
                      strokeWidth={1}
                      className="mb-5 text-[#C5A7EC]"
                    />

                    <h4 className="text-xl">
                      {projects.length
                        ? "No matching projects."
                        : "Your work starts here."}
                    </h4>

                    <p className="mt-3 text-sm text-[#BDAAD0]">
                      {projects.length
                        ? "Try another search or filter."
                        : "Create your first portfolio project."}
                    </p>

                    {!projects.length && (
                      <button
                        onClick={newProject}
                        className="mt-6 flex items-center gap-2 rounded-full border border-[#C5A7EC]/25 px-5 py-3 text-xs"
                      >
                        <Plus size={15} />
                        Create project
                      </button>
                    )}

                  </div>
                ) : (
                  <div className="grid gap-5 xl:grid-cols-2">

                    {filteredProjects.map((project) => (
                      <motion.article
                        layout
                        key={project.id}
                        className="overflow-hidden rounded-2xl border border-[#C5A7EC]/10 bg-[#241735]"
                      >

                        <div className="relative aspect-[16/9] overflow-hidden bg-[#281b3e]">

                          {project.coverImage ? (
                            <img
                              src={project.coverImage}
                              alt={project.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Images
                                size={40}
                                strokeWidth={1}
                                className="text-[#847098]"
                              />
                            </div>
                          )}

                          <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[10px] ${
                            project.published
                              ? "bg-[#D9E8D0] text-[#263523]"
                              : "bg-[#302820] text-[#F4E9FF]"
                          }`}>
                            {project.published
                              ? "Published"
                              : "Draft"}
                          </span>

                          {project.featured && (
                            <Star
                              size={18}
                              className="absolute right-4 top-4 fill-[#F4E9FF] text-[#F4E9FF]"
                            />
                          )}

                        </div>

                        <div className="p-6">

                          <p className="mb-2 text-[10px] uppercase tracking-widest text-[#C5A7EC]">
                            {project.category || "Uncategorized"}
                            {"- "}
                            {project.year}
                          </p>

                          <h4 className="text-2xl font-medium tracking-tight">
                            {project.title}
                          </h4>

                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#BDAAD0]">
                            {project.tagline || project.description}
                          </p>

                          <div className="mt-5 flex flex-wrap gap-2">

                            {project.technologies.slice(0, 5).map((tech, index) => (
                              <span
                                key={`${tech}-${index}`}
                                className="rounded-full border border-[#C5A7EC]/15 px-3 py-1.5 text-[10px] text-[#C5A7EC]"
                              >
                                {tech}
                              </span>
                            ))}

                          </div>

                          <div className="mt-6 flex items-center gap-2 border-t border-[#C5A7EC]/10 pt-5">

                            <button
                              onClick={() => editProject(project)}
                              disabled={busyId === project.id}
                              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#F4E9FF] px-3 py-3 text-xs text-[#171028]"
                            >
                              <Pencil size={14} />
                              Edit
                            </button>

                            <button
                              onClick={() => togglePublished(project)}
                              disabled={busyId === project.id}
                              title={project.published ? "Unpublish" : "Publish"}
                              className="rounded-lg border border-[#C5A7EC]/15 p-3 text-[#C5A7EC] hover:bg-white/5"
                            >
                              {project.published
                                ? <EyeOff size={16} />
                                : <Eye size={16} />}
                            </button>

                            <button
                              onClick={() => removeProject(project)}
                              disabled={busyId === project.id}
                              title="Delete project"
                              className="rounded-lg border border-[#C5A7EC]/15 p-3 text-[#BDAAD0] hover:border-red-400/20 hover:text-red-300"
                            >
                              <Trash2 size={16} />
                            </button>

                          </div>

                        </div>

                      </motion.article>
                    ))}

                  </div>
                )}

              </>
            )}

            {!["Overview","Projects","Media library"].includes(activeTab) && <PortfolioEditor key={activeTab} tab={activeTab}/>}
            {/* Media library */}
            {activeTab === "Media library" && (
              <>
                <h2 className="mb-3 text-4xl tracking-tight">
                  Media library
                </h2>

                <p className="mb-10 text-sm text-[#BDAAD0]">
                  Images currently attached to your projects.
                </p>

                <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">

                  {projects.flatMap((project) => [
                    ...(project.coverImage
                      ? [{
                          id: `${project.id}-cover`,
                          url: project.coverImage,
                          alt: `${project.title} - Cover`,
                        }]
                      : []),
                    ...project.images,
                  ]).map((image) => (
                    <a
                      key={image.id}
                      href={image.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="overflow-hidden rounded-xl border border-[#C5A7EC]/10 bg-[#241735]"
                    >
                      <img
                        src={image.url}
                        alt={image.alt}
                        className="aspect-video w-full object-cover"
                      />

                      <p className="truncate p-4 text-xs text-[#BDAAD0]">
                        {image.alt}
                      </p>
                    </a>
                  ))}

                </div>

                {stats[3].value === 0 && (
                  <div className="rounded-2xl border border-dashed border-[#C5A7EC]/20 p-16 text-center text-sm text-[#BDAAD0]">
                    No media assets yet.
                  </div>
                )}

              </>
            )}

          </section>

        </div>

      </div>

      {/* Project editor */}
      <AnimatePresence>

        {editorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-3 backdrop-blur-xl md:p-8"
            onClick={closeEditor}
          >

            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              role="dialog"
              aria-modal="true"
              aria-label={editingId ? "Edit project" : "Create project"}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="max-h-[92dvh] w-full max-w-[900px] overflow-y-auto rounded-2xl border border-[#C5A7EC]/20 bg-[#241735]"
            >

              <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#C5A7EC]/10 bg-[#241735]/95 px-6 py-6 backdrop-blur-xl md:px-9">

                <div>
                  <p className="mb-2 text-[9px] uppercase tracking-[0.25em] text-[#C5A7EC]">
                    Project management
                  </p>

                  <h2 className="text-2xl tracking-tight">
                    {editingId ? "Edit project" : "New project"}
                  </h2>
                </div>

                <button
                  onClick={closeEditor}
                  disabled={saving || uploading}
                  aria-label="Close editor"
                  className="rounded-full border border-[#C5A7EC]/20 p-3"
                >
                  <X size={18} />
                </button>

              </div>

              <form
                onSubmit={saveProject}
                className="space-y-9 p-6 md:p-9"
              >

                {/* General information */}
                <section className="space-y-5">

                  <h3 className="text-lg font-medium">
                    General information
                  </h3>

                  <div className="grid gap-5 md:grid-cols-2">

                    <div>
                      <label className={labelClass}>Project title</label>
                      <input
                        required
                        value={form.title}
                        onChange={(e) => {
                          const title = e.target.value;

                          setForm((previous) => ({
                            ...previous,
                            title,
                            slug: editingId
                              ? previous.slug
                              : slugify(title),
                          }));
                        }}
                        placeholder="Built Wright"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>URL slug</label>
                      <input
                        value={form.slug}
                        onChange={(e) =>
                          updateField("slug", e.target.value)
                        }
                        placeholder="built-wright"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Category</label>
                      <input
                        value={form.category}
                        onChange={(e) =>
                          updateField("category", e.target.value)
                        }
                        placeholder="Web development"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Year</label>
                      <input
                        value={form.year}
                        onChange={(e) =>
                          updateField("year", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                  </div>

                  <div>
                    <label className={labelClass}>Tagline</label>
                    <input
                      value={form.tagline}
                      onChange={(e) =>
                        updateField("tagline", e.target.value)
                      }
                      placeholder="A short introduction to the project."
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={6}
                      value={form.description}
                      onChange={(e) =>
                        updateField("description", e.target.value)
                      }
                      placeholder="Describe the project, its purpose and your contribution..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                </section>

                {/* Technical details */}
                <section className="space-y-5 border-t border-[#C5A7EC]/10 pt-8">

                  <h3 className="text-lg font-medium">
                    Technical details
                  </h3>

                  <div>
                    <label className={labelClass}>
                      Technologies - separated by commas
                    </label>

                    <input
                      value={technologiesText}
                      onChange={(e) =>
                        setTechnologiesText(e.target.value)
                      }
                      placeholder="Next.js, TypeScript, Firebase, Tailwind CSS"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Key features- one per line
                    </label>

                    <textarea
                      rows={5}
                      value={featuresText}
                      onChange={(e) =>
                        setFeaturesText(e.target.value)
                      }
                      placeholder={"Responsive interface\nReal-time database\nInteractive animations"}
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                </section>

                {/* External links */}
                <section className="space-y-5 border-t border-[#C5A7EC]/10 pt-8">

                  <h3 className="text-lg font-medium">
                    External links
                  </h3>

                  <div className="grid gap-5 md:grid-cols-2">

                    <div>
                      <label className={labelClass}>
                        <Github size={13} className="mr-2 inline" />
                        GitHub repository
                      </label>

                      <input
                        type="url"
                        value={form.githubUrl}
                        onChange={(e) =>
                          updateField("githubUrl", e.target.value)
                        }
                        placeholder="https://github.com/..."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        <Globe size={13} className="mr-2 inline" />
                        Live website
                      </label>

                      <input
                        type="url"
                        value={form.liveUrl}
                        onChange={(e) =>
                          updateField("liveUrl", e.target.value)
                        }
                        placeholder="https://..."
                        className={inputClass}
                      />
                    </div>

                  </div>

                  <p className="text-xs text-[#AFA0C2]">
                    Both links are optional.
                  </p>

                </section>

                <section className="space-y-4 border-t border-[#C5A7EC]/10 pt-8">
                  <h3 className="text-lg font-medium">Video walkthrough</h3>
                  <label className={labelClass} htmlFor="walkthrough">Direct MP4 / WebM URL or local path</label>
                  <input id="walkthrough" value={form.videoUrl ?? ""} onChange={(e) => updateField("videoUrl", e.target.value)} placeholder="/videos/project-slug/walkthrough.mp4" className={inputClass}/>
                  <p className="text-xs leading-relaxed text-[#C5A7EC]">Upload an MP4 up to 50 MB or paste a direct GitHub Releases video URL. The video appears only after you save a published project.</p>
                  <input type="file" aria-label="Upload walkthrough video" accept="video/mp4" disabled={uploading} onChange={async e=>{const f=e.target.files?.[0];if(!f)return;setEditorError("");setUploading(true);setVideoProgress(0);try{updateField("videoUrl",await uploadPortfolioMedia(f,"video",setVideoProgress))}catch(err){setEditorError(String(err))}finally{setUploading(false);setVideoProgress(null);e.target.value=""}}}/>{videoProgress!==null&&<p role="status" className="text-xs text-[#C5A7EC]">{videoProgress>=99?"Finalizing GitHub video…":`Uploading video: ${videoProgress}%`}</p>}<a className="block text-xs underline" href="https://github.com/siamfahad/fahad-portfolio/releases" target="_blank" rel="noreferrer">Manage video files on GitHub Releases</a><label htmlFor="captions" className={labelClass}>English captions (optional)</label>
                  <input id="captions" value={form.videoCaptionsUrl ?? ""} onChange={(e) => updateField("videoCaptionsUrl", e.target.value)} placeholder="/videos/project-slug/captions.vtt" className={inputClass}/>
                </section>

                {/* Cover image */}
                <section className="space-y-5 border-t border-[#C5A7EC]/10 pt-8">

                  <h3 className="text-lg font-medium">
                    Cover image
                  </h3>

                  <input
                    ref={coverInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    hidden
                    onChange={(e) => handleUpload(e, "cover")}
                  />

                  {form.coverImage ? (
                    <div className="relative overflow-hidden rounded-xl">

                      <img
                        src={form.coverImage}
                        alt="Project cover"
                        className="aspect-video w-full object-cover"
                      />

                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => updateField("coverImage", "")}
                        aria-label="Remove cover image"
                        className="absolute right-3 top-3 rounded-full bg-black/70 p-3"
                      >
                        <X size={17} />
                      </button>

                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => coverInput.current?.click()}
                      className="flex min-h-[200px] w-full flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-[#C5A7EC]/25 bg-[#171028] text-[#C5A7EC] hover:border-[#C5A7EC]/60"
                    >
                      {uploading
                        ? <Loader2 className="animate-spin" />
                        : <Upload size={26} strokeWidth={1} />}

                      <span className="text-sm">
                        Upload cover image
                      </span>

                      <span className="text-[10px] text-[#AFA0C2]">
                        Maximum 4 MB· Automatic WebP conversion
                      </span>
                    </button>
                  )}

                  {form.coverImage && (
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => coverInput.current?.click()}
                      className="text-xs text-[#C5A7EC] underline"
                    >
                      Replace cover image
                    </button>
                  )}

                </section>

                {/* Gallery */}
                <section className="space-y-5 border-t border-[#C5A7EC]/10 pt-8">

                  <div className="flex items-center justify-between">

                    <h3 className="text-lg font-medium">
                      Project gallery
                    </h3>

                    <span className="text-xs text-[#AFA0C2]">
                      {form.images.length} images
                    </span>

                  </div>

                  <input
                    ref={galleryInput}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    hidden
                    onChange={(e) => handleUpload(e, "gallery")}
                  />

                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3">

                    {form.images.map((image) => (
                      <div
                        key={image.id}
                        className="relative overflow-hidden rounded-xl border border-[#C5A7EC]/10"
                      >

                        <img
                          src={image.url}
                          alt={image.alt}
                          className="aspect-video w-full object-cover"
                        />

                        <button
                          type="button"
                          disabled={uploading}
                          aria-label="Remove gallery image"
                          onClick={() =>
                            updateField(
                              "images",
                              form.images.filter(
                                (item) => item.id !== image.id
                              )
                            )
                          }
                          className="absolute right-2 top-2 rounded-full bg-black/70 p-2"
                        >
                          <X size={14} />
                        </button>

                      </div>
                    ))}

                    <button
                      type="button"
                      disabled={uploading || form.images.length >= 30}
                      onClick={() => galleryInput.current?.click()}
                      className="flex aspect-video flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#C5A7EC]/25 bg-[#171028] text-[#C5A7EC]"
                    >
                      {uploading
                        ? <Loader2 className="animate-spin" />
                        : <ImagePlus size={24} strokeWidth={1} />}

                      <span className="text-xs">
                        Add images
                      </span>
                    </button>

                  </div>

                </section>

                {/* Publishing settings */}
                <section className="space-y-5 border-t border-[#C5A7EC]/10 pt-8">

                  <h3 className="text-lg font-medium">
                    Publishing settings
                  </h3>

                  <div className="grid gap-4 md:grid-cols-2">

                    {[
                      {
                        key: "published" as const,
                        title: "Published",
                        description: "Visible on your public portfolio.",
                      },
                      {
                        key: "featured" as const,
                        title: "Featured",
                        description: "Highlight this project.",
                      },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          updateField(item.key, !form[item.key])
                        }
                        className="flex items-center justify-between gap-4 rounded-xl border border-[#C5A7EC]/15 p-5 text-left"
                      >
                        <div>
                          <p className="text-sm">
                            {item.title}
                          </p>

                          <p className="mt-2 text-[10px] text-[#AFA0C2]">
                            {item.description}
                          </p>
                        </div>

                        <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                          form[item.key]
                            ? "bg-[#C5A7EC]"
                            : "bg-[#383129]"
                        }`}>
                          <span className={`absolute top-1 h-4 w-4 rounded-full bg-[#171028] transition-all ${
                            form[item.key]
                              ? "left-6"
                              : "left-1"
                          }`} />
                        </span>
                      </button>
                    ))}

                  </div>

                  <div>
                    <label className={labelClass}>
                      Display order
                    </label>

                    <input
                      type="number"
                      min={0}
                      value={form.order}
                      onChange={(e) =>
                        updateField("order", Number(e.target.value))
                      }
                      className={`${inputClass} max-w-[160px]`}
                    />

                    <p className="mt-2 text-xs text-[#AFA0C2]">
                      Lower numbers appear first.
                    </p>
                  </div>

                </section>

                {editorError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300"
                  >
                    {editorError}
                  </div>
                )}

                <div className="flex justify-end gap-3 border-t border-[#C5A7EC]/10 pt-6">

                  <button
                    type="button"
                    disabled={saving || uploading}
                    onClick={closeEditor}
                    className="rounded-full border border-[#C5A7EC]/20 px-6 py-3.5 text-xs"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="flex items-center gap-3 rounded-full bg-[#F4E9FF] px-7 py-3.5 text-xs font-medium text-[#171028] disabled:opacity-50"
                  >
                    {saving || uploading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Check size={16} />
                    )}

                    {uploading
                      ? "Uploading..."
                      : saving
                        ? "Saving..."
                        : editingId
                          ? "Save changes"
                          : "Create project"}
                  </button>

                </div>

              </form>

            </motion.div>

          </motion.div>
        )}

      </AnimatePresence>

      {/* Custom confirmation dialog */}
      <AnimatePresence>
        {confirmation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => finishConfirmation(false)}
            className="fixed inset-0 z-[11000] flex items-center justify-center bg-black/75 p-5 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25 }}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="confirmation-title"
              aria-describedby="confirmation-description"
              data-lenis-prevent
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-[440px] rounded-3xl border border-[#C5A7EC]/20 bg-[#211D18] p-7 shadow-2xl md:p-9"
            >
              <div className="mb-7 flex items-center justify-between">
                <div
                  className={
                    "flex h-14 w-14 items-center justify-center rounded-2xl " +
                    (confirmation.danger
                      ? "bg-red-400/10 text-red-300"
                      : "bg-[#C5A7EC]/10 text-[#C5A7EC]")
                  }
                >
                  {confirmation.danger ? (
                    <Trash2 size={24} strokeWidth={1.5} />
                  ) : (
                    <Globe size={24} strokeWidth={1.5} />
                  )}
                </div>

                <button
                  type="button"
                  aria-label="Close confirmation"
                  onClick={() => finishConfirmation(false)}
                  className="rounded-full border border-[#C5A7EC]/15 p-2 text-[#C5A7EC] transition-colors hover:bg-white/5"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="mb-3 text-[9px] uppercase tracking-[0.25em] text-[#C5A7EC]">
                Project management
              </p>

              <h2
                id="confirmation-title"
                className="text-3xl font-medium tracking-tight text-[#F4E9FF]"
              >
                {confirmation.title}
              </h2>

              <p
                id="confirmation-description"
                className="mt-4 text-sm leading-relaxed text-[#BBAACD]"
              >
                {confirmation.description}
              </p>

              <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-[#C5A7EC]/10 pt-6">
                <button
                  type="button"
                  autoFocus
                  onClick={() => finishConfirmation(false)}
                  className="rounded-full border border-[#C5A7EC]/20 px-5 py-3 text-xs text-[#F4E9FF] transition-colors hover:bg-white/5"
                >
                  Cancel
                </button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => finishConfirmation(true)}
                  className={
                    "flex items-center gap-2 rounded-full px-5 py-3 text-xs font-medium transition-colors " +
                    (confirmation.danger
                      ? "bg-[#B95353] text-white hover:bg-[#CA6262]"
                      : "bg-[#F4E9FF] text-[#171028] hover:bg-[#F0E9DF]")
                  }
                >
                  {confirmation.danger ? (
                    <Trash2 size={14} />
                  ) : (
                    <Check size={14} />
                  )}
                  {confirmation.button}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notification */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-[10000] flex items-center gap-3 rounded-xl border border-[#C5A7EC]/20 bg-[#29241E] px-5 py-4 text-xs text-[#F4E9FF] shadow-2xl"
          >
            <Check size={17} className="text-[#C5A7EC]" />
            {notice}
          </motion.div>
        )}
      </AnimatePresence>

    </main>
  );
}

