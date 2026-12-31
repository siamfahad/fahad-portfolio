"use client";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Play, Pause } from "lucide-react";



import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  GitBranch,
  Globe,
  X,
  Layers,
  Image as ImageIcon,
} from "lucide-react";

import ProjectExtras from "./ProjectExtras";
import type { Project } from "@/lib/projects";

const technologyIcons: Record<string, string> = {
  "next.js": "nextjs-original",
  nextjs: "nextjs-original",
  react: "react-original",
  typescript: "typescript-original",
  javascript: "javascript-original",
  firebase: "firebase-plain",
  firestore: "firebase-plain",
  "tailwind css": "tailwindcss-original",
  tailwindcss: "tailwindcss-original",
  "node.js": "nodejs-original",
  nodejs: "nodejs-original",
  python: "python-original",
  java: "java-original",
  html: "html5-original",
  html5: "html5-original",
  css: "css3-original",
  css3: "css3-original",
  mongodb: "mongodb-original",
  mysql: "mysql-original",
  postgresql: "postgresql-original",
  "three.js": "threejs-original",
  threejs: "threejs-original",
  "react three fiber": "threejs-original",
  "framer motion": "framermotion-original",
  gsap: "gsap-original",
  github: "github-original",
  git: "git-original",
  vercel: "vercel-original",
  cloudflare: "cloudflare-original",
  docker: "docker-original",
  "c++": "cplusplus-original",
  "c#": "csharp-original",
};

function Technology({ name }: { name: string }) {
  const icon = technologyIcons[name.toLowerCase().trim()];

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[#B6A28D]/15 px-2.5 py-1.5 text-[10px] text-[#B6A28D]">
      {icon && (
        <i
          aria-hidden="true"
          className={`devicon-${icon} text-base`}
        />
      )}
      {name}
    </span>
  );
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#000000" }} className="group inline-flex items-center gap-2 rounded-full bg-[#E0D2BF] px-4 py-2.5 text-xs font-semibold !text-black transition-colors hover:bg-white hover:!text-black"
        >
          <Globe size={14} style={{ color: "#000000" }} />
          Live website
          <ArrowUpRight
            size={15}
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </a>
      )}

      {project.githubUrl && (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 rounded-full border border-[#B6A28D]/25 px-5 py-3 text-xs text-[#E0D2BF] transition-colors hover:bg-[#B6A28D]/10"
        >
          <GitBranch size={15} />
          Source code
          <ArrowUpRight size={14} />
        </a>
      )}
    </div>
  );
}



function ProjectSlideshow({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: () => void;
}) {
  const reduceMotion = useReducedMotion();

  const containerRef = useRef<HTMLDivElement>(null);
  const gestureRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const lastWheel = useRef(0);
  const wheelDistance = useRef(0);

  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);

  const images = Array.from(
    new Set(
      [
        project.coverImage,
        ...project.images.map((image) => image.url),
      ].filter(Boolean)
    )
  );

  const count = images.length;
  const active = count ? current % count : 0;

  // Only animate when the image is on screen.
  useEffect(() => {
    const element = containerRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(
          entry.isIntersecting &&
          entry.intersectionRatio >= 0.5
        );
      },
      { threshold: [0, 0.5, 1] }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  // Stop animation when the browser tab is hidden.
  useEffect(() => {
    function updateVisibility() {
      setTabVisible(!document.hidden);
    }

    updateVisibility();

    document.addEventListener(
      "visibilitychange",
      updateVisibility
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        updateVisibility
      );
    };
  }, []);

  // Automatic slideshow.
  useEffect(() => {
    if (
      count <= 1 ||
      !visible ||
      !tabVisible ||
      paused ||
      dragging ||
      reduceMotion
    ) return;

    const timer = window.setTimeout(() => {
      setDirection(1);
      setCurrent((previous) => (previous + 1) % count);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [
    count,
    current,
    visible,
    tabVisible,
    paused,
    dragging,
    reduceMotion,
  ]);

  function navigate(step: number) {
    if (count <= 1) return;

    setDirection(step);

    setCurrent((previous) =>
      (previous + step + count) % count
    );
  }

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        role="group"
        aria-label={project.title + " image gallery"}
        className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#B6A28D]/10 bg-[#211C17]"
      >
        <button
          type="button"
          aria-label={"Explore " + project.title}
          style={{ touchAction: "pan-y" }}
          className="absolute inset-0 h-full w-full cursor-grab select-none overflow-hidden active:cursor-grabbing"
          onPointerDown={(event) => {
            if (event.button !== 0) return;

            suppressClick.current = false;

            gestureRef.current = {
              x: event.clientX,
              y: event.clientY,
            };

            setDragging(true);

            event.currentTarget.setPointerCapture(
              event.pointerId
            );
          }}
          onPointerUp={(event) => {
            const start = gestureRef.current;

            gestureRef.current = null;
            setDragging(false);

            if (!start) return;

            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;

            if (
              Math.abs(dx) > 35 &&
              Math.abs(dx) > Math.abs(dy)
            ) {
              suppressClick.current = true;
              navigate(dx < 0 ? 1 : -1);
            }
          }}
          onPointerCancel={() => {
            gestureRef.current = null;
            setDragging(false);
          }}
          onLostPointerCapture={() => {
            gestureRef.current = null;
            setDragging(false);
          }}
          onClick={(event) => {
            if (suppressClick.current && event.detail !== 0) {
              suppressClick.current = false;
              return;
            }

            onOpen();
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              navigate(1);
            }

            if (event.key === "ArrowLeft") {
              event.preventDefault();
              navigate(-1);
            }
          }}
          onWheel={(event) => {
            if (
              Math.abs(event.deltaX) <=
              Math.abs(event.deltaY)
            ) return;

            const now = Date.now();

            if (now - lastWheel.current < 700) return;

            wheelDistance.current += event.deltaX;

            if (Math.abs(wheelDistance.current) < 40) return;

            navigate(wheelDistance.current > 0 ? 1 : -1);

            wheelDistance.current = 0;
            lastWheel.current = now;
          }}
        >
          {count > 0 ? (
            <AnimatePresence
              initial={false}
              custom={direction}
            >
              <motion.img
                key={images[active]}
                src={images[active]}
                alt={project.title + " preview " + (active + 1)}
                custom={direction}
                variants={{
                  enter: (dir: number) => ({
                    x: reduceMotion
                      ? 0
                      : dir > 0 ? "100%" : "-100%",
                    opacity: reduceMotion ? 0 : 1,
                  }),
                  center: {
                    x: 0,
                    opacity: 1,
                  },
                  exit: (dir: number) => ({
                    x: reduceMotion
                      ? 0
                      : dir > 0 ? "-100%" : "100%",
                    opacity: reduceMotion ? 0 : 1,
                  }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  duration: reduceMotion ? 0 : 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                draggable={false}
                loading="lazy"
                className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
              />
            </AnimatePresence>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-[#887B6C]">
              <Layers size={32} strokeWidth={1} />

              <span className="text-xs">
                {project.title}
              </span>
            </div>
          )}
        </button>

        {project.featured && (
          <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-[9px] uppercase tracking-widest text-white backdrop-blur-md">
            Featured
          </span>
        )}

        {count > 1 && !reduceMotion && (
          <button
            type="button"
            aria-label={
              paused ? "Play slideshow" : "Pause slideshow"
            }
            onClick={() => setPaused((value) => !value)}
            className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-black/80"
          >
            {paused ? (
              <Play size={13} fill="currentColor" />
            ) : (
              <Pause size={13} fill="currentColor" />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onOpen}
          aria-label="Open project details"
          style={{ color: "#000000" }}
          className="absolute bottom-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#E0D2BF] transition-transform hover:rotate-12"
        >
          <ArrowUpRight size={18} strokeWidth={1.5} />
        </button>
      </div>

      {/* Minimal image navigation */}
      {count > 1 && (
        <div className="mt-2">
          <div className="flex items-center gap-1">
            {images.map((url, index) => (
              <button
                key={url}
                type="button"
                aria-label={"Show image " + (index + 1)}
                aria-pressed={active === index}
                onClick={() => {
                  setDirection(index > active ? 1 : -1);
                  setCurrent(index);
                }}
                className="flex min-w-0 flex-1 items-center py-2"
              >
                <span className="relative block h-[2px] w-full overflow-hidden rounded-full bg-[#B6A28D]/20">
                  {active === index && (
                    <motion.span
                      className="absolute inset-y-0 left-0 bg-[#E0D2BF]"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{
                        duration: 0.3,
                        ease: "easeOut",
                      }}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10px] tracking-wide text-[#A99B8A]">
              Swipe to explore
            </span>

            <span className="text-[10px] tabular-nums tracking-wider text-[#A99B8A]">
              {String(active + 1).padStart(2, "0")}
              {" / "}
              {String(count).padStart(2, "0")}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Projects({
  projects,
}: {
  projects: Project[];
}) {
  const [selected, setSelected] = useState<Project | null>(
    null
  );

  const [activeImage, setActiveImage] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const reduceMotion = useReducedMotion();

  const visibleProjects = showAll
    ? projects
    : projects.slice(0, 4);

  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const gallery = selected
    ? [
        ...(selected.coverImage
          ? [
              {
                id: "cover",
                url: selected.coverImage,
                alt: `${selected.title} cover`,
              },
            ]
          : []),
        ...selected.images.filter(
          (image) => image.url !== selected.coverImage
        ),
      ]
    : [];

  function openProject(project: Project) {
    previousFocus.current =
      document.activeElement as HTMLElement;

    setActiveImage(0);
    setSelected(project);
  }

  function closeProject() {
    setSelected(null);
    setActiveImage(0);
  }

  function nextImage() {
    if (!gallery.length) return;

    setActiveImage(
      (previous) => (previous + 1) % gallery.length
    );
  }

  function previousImage() {
    if (!gallery.length) return;

    setActiveImage(
      (previous) =>
        (previous - 1 + gallery.length) % gallery.length
    );
  }

  useEffect(() => {
    if (!selected) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    dialogRef.current?.focus();

    function handleKeyboard(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelected(null);
        setActiveImage(0);
      }

      if (event.key === "Tab") {
        const elements =
          dialogRef.current?.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), video[controls], [tabindex="0"]'
          );

        if (!elements?.length) return;

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (
          event.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === dialogRef.current)
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyboard);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyboard
      );

      previousFocus.current?.focus();
    };
  }, [selected]);

  return (
    <>
      <section
        id="projects"
        className="relative scroll-mt-24 overflow-hidden bg-[#151310] px-6 py-20 text-[#E0D2BF] md:px-14 md:py-28"
      >
        <div className="mx-auto max-w-[1320px]">

          {/* Section heading */}
          <div className="mb-16 flex items-center justify-between border-t border-[#B6A28D]/20 pt-6">

            <span className="text-[10px] uppercase tracking-[0.25em] text-[#B6A28D]">
              02 / Selected projects
            </span>

            

          </div>

          <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">

            <motion.h2
              initial={{ opacity: 0, y: 45 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{
                duration: 0.9,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="text-[clamp(3.5rem,8vw,8rem)] font-medium leading-[0.85] tracking-[-0.085em]"
            >
              Selected
              <span className="block font-serif italic tracking-[-0.07em] text-[#B6A28D]">
                works.
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.2 }}
              className="max-w-[330px] text-sm leading-[1.9] text-[#A99B8A] md:pb-3"
            >
              A collection of digital experiences,
              experiments and ideas brought to life through
              thoughtful design, engineering and code.
            </motion.p>

          </div>

          
          {/* Project collection */}
          {projects.length > 0 ? (
            <>
              <motion.div
                layout={!reduceMotion}
                className="grid grid-cols-1 items-stretch gap-x-8 gap-y-14 md:grid-cols-2 xl:gap-x-12 xl:gap-y-16"
              >
                <AnimatePresence initial={false}>
                  {visibleProjects.map((project) => (
                    <motion.article
                      layout={!reduceMotion}
                      key={project.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                      transition={{ duration: reduceMotion ? 0 : 0.4 }}
                      className="group flex min-w-0 flex-col border-t border-[#B6A28D]/15 pt-5"
                    >
                      <ProjectSlideshow
                        project={project}
                        onOpen={() => openProject(project)}
                      />

                      {/* Project information */}
                      <div className="flex flex-1 flex-col pt-5">
                        <button
                          type="button"
                          onClick={() => openProject(project)}
                          className="mb-3 text-left"
                        >
                          <h3 className="break-words text-[clamp(1.5rem,2.5vw,2.6rem)] font-medium leading-tight tracking-[-0.045em] text-[#E0D2BF] transition-colors hover:text-[#B6A28D]">
                            {project.title}
                          </h3>
                        </button>

                        <p className="mb-5 line-clamp-2 min-h-[44px] text-sm leading-relaxed text-[#A99B8A]">
                          {project.tagline || project.description || "Explore the project."}
                        </p>

                        {/* Technology preview */}
                        <div className="mb-6 flex flex-wrap items-center gap-1.5">
                          {project.technologies.slice(0, 5).map(
                            (technology, i) => (
                              <Technology
                                key={technology + "-" + i}
                                name={technology}
                              />
                            )
                          )}

                          {project.technologies.length > 5 && (
                            <button
                              type="button"
                              onClick={() => openProject(project)}
                              aria-label="View all technologies"
                              className="rounded-full border border-[#B6A28D]/20 px-3 py-2 text-[10px] text-[#B6A28D] transition-colors hover:bg-[#B6A28D]/10"
                            >
                              +{project.technologies.length - 5}
                            </button>
                          )}
                        </div>

                        {/* Project actions */}
                        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#B6A28D]/10 pt-4">
                          <ProjectLinks project={project} />

                          <button
                            type="button"
                            onClick={() => openProject(project)}
                            className="inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-xs text-[#B6A28D] transition-colors hover:text-[#E0D2BF]"
                          >
                            Details
                            <ArrowUpRight size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </motion.div>

              {/* More projects */}
              {projects.length > 4 && (
                <div className="mt-16 flex flex-col items-center gap-4 border-t border-[#B6A28D]/15 pt-10">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#887B6C]">
                    Showing {visibleProjects.length} of {projects.length} projects
                  </p>

                  <motion.button
                    type="button"
                    aria-expanded={showAll}
                    whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                    onClick={() => setShowAll(!showAll)}
                    className="group flex items-center gap-6 rounded-full border border-[#B6A28D]/30 px-7 py-3.5 text-sm text-[#E0D2BF] transition-colors hover:bg-[#B6A28D]/10"
                  >
                    {showAll
                      ? "Show less"
                      : "More projects (" + (projects.length - 4) + ")"}

                    <motion.span
                      animate={{ rotate: showAll ? -90 : 90 }}
                      transition={{ duration: reduceMotion ? 0 : 0.3 }}
                    >
                      <ArrowRight size={17} />
                    </motion.span>
                  </motion.button>
                </div>
              )}
            </>
          ) : (
            <div className="flex min-h-[220px] flex-col items-center justify-center border-y border-[#B6A28D]/15 text-center">
              <Layers
                size={32}
                strokeWidth={1}
                className="mb-5 text-[#B6A28D]"
              />

              <p className="font-serif text-3xl italic text-[#B6A28D]">
                More work is on the way.
              </p>

              <p className="mt-4 text-xs text-[#887B6C]">
                New projects will appear here soon.
              </p>
            </div>
          )}

          <div className="mt-24 flex items-center justify-between border-t border-[#B6A28D]/15 pt-6 text-[10px] uppercase tracking-[0.2em] text-[#887B6C]">

            <span>End of selected works</span>

            <span>
              {String(projects.length).padStart(2, "0")}{" "}
              Projects
            </span>

          </div>

        </div>
      </section>

      {/* Project detail modal */}
      <AnimatePresence>

        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={closeProject}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 p-3 backdrop-blur-xl md:p-8"
          >

            <motion.div
              ref={dialogRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-dialog-title"
              data-lenis-prevent
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 25, scale: 0.98 }}
              transition={{
                duration: 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[92dvh] w-full max-w-[1150px] overflow-y-auto rounded-2xl border border-[#B6A28D]/20 bg-[#1B1814] text-[#E0D2BF] outline-none"
            >

              {/* Modal header */}
              <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#B6A28D]/10 bg-[#1B1814]/95 px-6 py-5 backdrop-blur-xl md:px-10">

                <span className="text-[10px] uppercase tracking-[0.25em] text-[#B6A28D]">
                  Project overview
                </span>

                <button
                  type="button"
                  onClick={closeProject}
                  aria-label="Close project"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#B6A28D]/20 transition-colors hover:bg-[#B6A28D]/10"
                >
                  <X size={18} />
                </button>

              </div>

              <div className="p-6 md:p-10">

                

                <h2
                  id="project-dialog-title"
                  className="break-words text-[clamp(3rem,7vw,6rem)] font-medium leading-[0.95] tracking-[-0.07em]"
                >
                  {selected.title}
                </h2>

                {selected.tagline && (
                  <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#A99B8A]">
                    {selected.tagline}
                  </p>
                )}

                {/* Image gallery */}
                <div className="mt-10">

                  {gallery.length > 0 ? (
                    <>
                      <div className="relative overflow-hidden rounded-xl bg-[#151310]">

                        <AnimatePresence mode="wait">
                          <motion.img
                            key={gallery[activeImage]?.id}
                            src={gallery[activeImage]?.url}
                            alt={gallery[activeImage]?.alt}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="aspect-video w-full object-contain"
                          />
                        </AnimatePresence>

                        {gallery.length > 1 && (
                          <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full border border-white/10 bg-black/60 p-2 backdrop-blur-xl">

                            <button
                              type="button"
                              onClick={previousImage}
                              aria-label="Previous image"
                              className="rounded-full p-2.5 hover:bg-white/10"
                            >
                              <ArrowLeft size={17} />
                            </button>

                            <span className="px-2 text-xs">
                              {activeImage + 1} / {gallery.length}
                            </span>

                            <button
                              type="button"
                              onClick={nextImage}
                              aria-label="Next image"
                              className="rounded-full p-2.5 hover:bg-white/10"
                            >
                              <ArrowRight size={17} />
                            </button>

                          </div>
                        )}

                      </div>

                      {gallery.length > 1 && (
                        <div className="mt-4 flex gap-3 overflow-x-auto pb-2">

                          {gallery.map((image, index) => (
                            <button
                              key={`${image.id}-${index}`}
                              type="button"
                              onClick={() => setActiveImage(index)}
                              aria-label={`View image ${index + 1}`}
                              aria-pressed={activeImage === index}
                              className={`w-24 shrink-0 overflow-hidden rounded-lg border transition-opacity md:w-32 ${
                                activeImage === index
                                  ? "border-[#E0D2BF] opacity-100"
                                  : "border-transparent opacity-50 hover:opacity-100"
                              }`}
                            >
                              <img
                                src={image.url}
                                alt={image.alt}
                                loading="lazy"
                                className="aspect-video w-full object-cover"
                              />
                            </button>
                          ))}

                        </div>
                      )}

                    </>
                  ) : (
                    <div className="flex aspect-video items-center justify-center rounded-xl bg-[#151310]">
                      <ImageIcon
                        size={40}
                        strokeWidth={1}
                        className="text-[#887B6C]"
                      />
                    </div>
                  )}

                </div>

                <ProjectExtras key={selected.id} project={selected} />

                {/* Project information */}
                <div className="mt-12 grid gap-12 border-t border-[#B6A28D]/15 pt-10 lg:grid-cols-[1.3fr_1fr]">

                  <div>

                    <p className="mb-5 text-[10px] uppercase tracking-[0.25em] text-[#B6A28D]">
                      01 / About the project
                    </p>

                    <p className="whitespace-pre-wrap text-sm leading-[1.9] text-[#C4B6A5] md:text-base">
                      {selected.description ||
                        selected.tagline ||
                        "Project details coming soon."}
                    </p>

                    {selected.features.length > 0 && (
                      <div className="mt-10">

                        <p className="mb-5 text-[10px] uppercase tracking-[0.25em] text-[#B6A28D]">
                          02 / Key features
                        </p>

                        <div className="space-y-4">

                          {selected.features.map(
                            (feature, index) => (
                              <div
                                key={index}
                                className="flex items-start gap-3 border-b border-[#B6A28D]/10 pb-4"
                              >
                                <ArrowUpRight
                                  size={15}
                                  className="mt-1 shrink-0 text-[#B6A28D]"
                                />

                                <p className="text-sm leading-relaxed text-[#C4B6A5]">
                                  {feature}
                                </p>
                              </div>
                            )
                          )}

                        </div>

                      </div>
                    )}

                  </div>

                  <div>

                    {selected.technologies.length > 0 && (
                      <>
                        <p className="mb-5 text-[10px] uppercase tracking-[0.25em] text-[#B6A28D]">
                          Technology stack
                        </p>

                        <div className="flex flex-wrap gap-2">

                          {selected.technologies.map(
                            (technology, index) => (
                              <Technology
                                key={`${technology}-${index}`}
                                name={technology}
                              />
                            )
                          )}

                        </div>
                      </>
                    )}

                    <div className="mt-10">

                      <ProjectLinks project={selected} />

                    </div>

                  </div>

                </div>

                <div className="mt-12 flex justify-end border-t border-[#B6A28D]/15 pt-6">

                  <button
                    type="button"
                    onClick={closeProject}
                    className="rounded-full border border-[#B6A28D]/25 px-6 py-3 text-xs transition-colors hover:bg-[#B6A28D]/10"
                  >
                    Close project
                  </button>

                </div>

              </div>

            </motion.div>

          </motion.div>
        )}

      </AnimatePresence>
    </>
  );
}
