
"use client";
import { useReducedMotion } from "@/hooks/useReducedMotion";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

import {
  X,
  Code2,
  Factory,
  Cpu,
  ArrowUpRight,
  Database,
  Terminal,
  ImageIcon,
} from "lucide-react";

import "devicon/devicon.min.css";

type Entry = {
  name: string;
  description?: string;
  logo?: string;
  image?: string;
};

type Category = {
  name: string;
  layout: "logos" | "machines" | "materials" | "list";
  items: Entry[];
};

const expertise = [
  {
    number: "01",
    title: "Software Development",
    description:
      "Web applications, databases and digital experiences.",
    icon: Code2,

    categories: [
      {
        name: "Languages",
        layout: "logos",
        items: [
          { name: "HTML5", logo: "html5-plain" },
          { name: "CSS3", logo: "css3-plain" },
          { name: "JavaScript", logo: "javascript-plain" },
          { name: "TypeScript", logo: "typescript-plain" },
          { name: "Python", logo: "python-plain" },
          { name: "Java", logo: "java-plain" },
          { name: "C", logo: "c-plain" },
          { name: "C++", logo: "cplusplus-plain" },
          { name: "C#", logo: "csharp-plain" },
          { name: "SQL" },
        ],
      },
      {
        name: "Frameworks",
        layout: "logos",
        items: [
          { name: "React", logo: "react-original" },
          { name: "Next.js", logo: "nextjs-plain" },
          { name: "Node.js", logo: "nodejs-plain" },
          {
            name: "Tailwind CSS",
            logo: "tailwindcss-original",
          },
        ],
      },
      {
        name: "Databases",
        layout: "logos",
        items: [
          {
            name: "MySQL",
            logo: "mysql-original",
            description: "Relational database",
          },
          {
            name: "PostgreSQL",
            logo: "postgresql-plain",
            description: "Relational database",
          },
          {
            name: "MongoDB",
            logo: "mongodb-plain",
            description: "Document database",
          },
          {
            name: "Firebase",
            logo: "firebase-plain",
            description: "Backend platform",
          },
          {
            name: "Cloud Firestore",
            description: "Cloud document database",
          },
        ],
      },
      {
        name: "Tools & APIs",
        layout: "logos",
        items: [
          { name: "Git", logo: "git-plain" },
          { name: "GitHub", logo: "github-original" },
          { name: "REST APIs" },
          { name: "Cloudflare", logo: "cloudflare-plain" },
        ],
      },
      {
        name: "Motion & 3D",
        layout: "logos",
        items: [
          { name: "Three.js", logo: "threejs-original" },
          {
            name: "React Three Fiber",
            logo: "react-original",
          },
          {
            name: "Framer Motion",
            logo: "framermotion-original",
          },
        ],
      },
    ] as Category[],
  },

  {
    number: "02",
    title: "Precision Manufacturing",
    description:
      "Cabinetry, CNC, edgebanding and industrial machinery.",
    icon: Factory,

    categories: [
      {
        name: "Machinery",
        layout: "machines",
        items: [
          {
            name: "HOLZ-HER LUMINA 1596",
            description:
              "Premium 4.0 · Laser edging · PUR technology",
            image:
              "/expertise/machines/holzher-lumina.webp",
          },
          {
            name: "IMA Novimat R3/L20",
            description: "Industrial edgebanding",
            image:
              "/expertise/machines/ima-novimat.webp",
          },
          {
            name: "FORMAT4 tempora F600",
            description: "Precision edgebanding",
            image:
              "/expertise/machines/format4-tempora.webp",
          },
          {
            name: "Biesse Rover K FT",
            description: "CNC machining · bSolid · G-code",
            image:
              "/expertise/machines/biesse-rover.webp",
          },
          {
            name: "Gabbiani Galaxy 140",
            description: "Industrial panel saw",
            image:
              "/expertise/machines/gabbiani-galaxy.webp",
          },
        ],
      },

      {
        name: "Materials",
        layout: "materials",
        items: [
          {
            name: "MDF",
            description: "Engineered wood",
            image: "/expertise/materials/mdf.webp",
          },
          {
            name: "Melamine",
            description: "Decorative panels",
            image: "/expertise/materials/melamine.webp",
          },
          {
            name: "High Gloss",
            description: "Reflective finish",
            image: "/expertise/materials/high-gloss.webp",
          },
          {
            name: "P-Lam",
            description: "Plastic laminate",
            image: "/expertise/materials/p-lam.webp",
          },
          {
            name: "Laminate",
            description: "Decorative surfaces",
            image: "/expertise/materials/laminate.webp",
          },
          {
            name: "White Oak",
            description: "Natural wood veneer",
            image: "/expertise/materials/white-oak.webp",
          },
          {
            name: "Red Oak",
            description: "Natural wood veneer",
            image: "/expertise/materials/red-oak.webp",
          },
          {
            name: "Walnut",
            description: "Natural wood veneer",
            image: "/expertise/materials/walnut.webp",
          },
          {
            name: "Maple",
            description: "Natural wood veneer",
            image: "/expertise/materials/maple.webp",
          },
        ],
      },

      {
        name: "Technologies",
        layout: "list",
        items: [
          {
            name: "Laser Edging",
            description: "HOLZ-HER LUMINA 1596",
          },
          {
            name: "PUR Adhesive",
            description: "Edge bonding",
          },
          {
            name: "EVA Adhesive",
            description: "Conventional edgebanding",
          },
          {
            name: "Biesse bSolid",
            description: "CNC programming",
          },
          {
            name: "G-code",
            description: "Machine programming",
          },
          {
            name: "CAD/CAM",
            description: "Digital manufacturing",
          },
          {
            name: "Machine Calibration",
            description: "Precision setup",
          },
          {
            name: "Troubleshooting",
            description: "Industrial diagnostics",
          },
        ],
      },

      {
        name: "Production",
        layout: "list",
        items: [
          { name: "Cabinet Assembly" },
          { name: "Cabinet Installation" },
          { name: "Technical Drawings" },
          { name: "Cut Lists" },
          { name: "Quality Control" },
          { name: "Material Processing" },
        ],
      },
    ] as Category[],
  },

  {
    number: "03",
    title: "Engineering & Problem Solving",
    description:
      "Connecting digital technology with real-world engineering.",
    icon: Cpu,

    categories: [
      {
        name: "Digital Engineering",
        layout: "list",
        items: [
          {
            name: "Interactive Animations",
            description: "Dynamic digital experiences",
          },
          {
            name: "AI Integration",
            description: "Intelligent applications",
          },
          {
            name: "Procedural 3D Modelling",
            description: "Algorithmic geometry",
          },
        ],
      },
      {
        name: "Industrial Engineering",
        layout: "list",
        items: [
          {
            name: "CAD/CAM",
            description: "Computer-aided manufacturing",
          },
          {
            name: "Software & Manufacturing Integration",
            description: "Digital and physical workflows",
          },
        ],
      },
    ] as Category[],
  },
];

// Image component with fallback.
function AssetImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#26211B] ${className}`}
      >
        <ImageIcon
          size={26}
          strokeWidth={1}
          className="text-[#B6A28D]/40"
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

// Category-specific layouts.
function CategoryContent({
  category,
}: {
  category: Category;
}) {
  const reduceMotion = useReducedMotion();

  const animation = (index: number) => ({
    initial: {
      opacity: reduceMotion ? 1 : 0,
      y: reduceMotion ? 0 : 12,
    },
    animate: {
      opacity: 1,
      y: 0,
    },
    transition: {
      duration: reduceMotion ? 0 : 0.35,
      delay: reduceMotion ? 0 : index * 0.045,
    },
  });

  // Technology logos.
  if (category.layout === "logos") {
    return (
      <div className="grid grid-cols-2 gap-3 py-5 sm:grid-cols-3 md:grid-cols-4 md:gap-4">
        {category.items.map((item, index) => (
          <motion.div
            key={item.name}
            {...animation(index)}
            className="group flex min-h-[135px] flex-col items-center justify-center gap-4 border border-[#B6A28D]/15 bg-[#201C17] p-4 text-center transition-colors duration-300 hover:border-[#B6A28D]/50 hover:bg-[#28221C]"
          >
            <div className="flex h-12 items-center justify-center text-[#E0D2BF] transition-transform duration-500 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-110">
              {item.logo ? (
                <i
                  aria-hidden="true"
                  className={`devicon-${item.logo} colored text-[42px]`}
                />
              ) : item.name === "REST APIs" ? (
                <Terminal size={40} strokeWidth={1.2} />
              ) : (
                <Database size={40} strokeWidth={1.2} />
              )}
            </div>

            <div>
              <h5 className="text-sm font-medium text-[#E0D2BF]">
                {item.name}
              </h5>

              {item.description && (
                <p className="mt-1 text-[10px] text-[#B6A28D]/70">
                  {item.description}
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  // Machine photographs.
  if (category.layout === "machines") {
    return (
      <div className="grid gap-x-6 gap-y-8 py-6 sm:grid-cols-2">
        {category.items.map((item, index) => (
          <motion.article
            key={item.name}
            {...animation(index)}
            className="group"
          >
            <h5 className="mb-3 text-lg font-medium tracking-tight text-[#E0D2BF] md:text-xl">
              {item.name}
            </h5>

            <div className="aspect-video overflow-hidden rounded-sm border border-[#B6A28D]/15 bg-[#26211B]">
              <AssetImage
                src={item.image!}
                alt={item.name}
                className="h-full w-full object-contain transition-transform duration-700 motion-safe:group-hover:scale-105"
              />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#B6A28D]/80">
              {item.description}
            </p>
          </motion.article>
        ))}
      </div>
    );
  }

  // Circular material library.
  if (category.layout === "materials") {
    return (
      <div className="grid grid-cols-3 gap-x-3 gap-y-9 py-8 sm:gap-x-6 md:gap-y-12 md:py-10">
        {category.items.map((item, index) => (
          <motion.div
            key={item.name}
            {...animation(index)}
            className="group flex flex-col items-center text-center"
          >
            <div className="relative h-20 w-20 overflow-hidden rounded-full border border-[#B6A28D]/40 p-1 transition-colors duration-300 group-hover:border-[#F0E9DF] sm:h-24 sm:w-24 md:h-28 md:w-28">
              <AssetImage
                src={item.image!}
                alt={item.name}
                className="h-full w-full rounded-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-110"
              />
            </div>

            <h5 className="mt-4 text-xs font-medium text-[#E0D2BF] md:text-sm">
              {item.name}
            </h5>

            <p className="mt-1 text-[10px] leading-relaxed text-[#B6A28D]/70 md:text-[11px]">
              {item.description}
            </p>
          </motion.div>
        ))}
      </div>
    );
  }

  // Technical capabilities.
  return (
    <div className="py-3">
      {category.items.map((item, index) => (
        <motion.div
          key={item.name}
          {...animation(index)}
          className="flex flex-col gap-2 border-b border-[#B6A28D]/15 py-5 md:flex-row md:items-center md:justify-between md:gap-6"
        >
          <h5 className="text-base font-light text-[#E0D2BF] md:text-lg">
            {item.name}
          </h5>

          {item.description && (
            <p className="text-xs text-[#B6A28D]/75">
              {item.description}
            </p>
          )}
        </motion.div>
      ))}
    </div>
  );
}

export default function Expertise() {
  const [mounted, setMounted] = useState(false);

  const [activePanel, setActivePanel] =
    useState<number | null>(null);

  const [activeCategory, setActiveCategory] =
    useState(0);

  const reduceMotion = useReducedMotion();

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const selected =
    activePanel !== null
      ? expertise[activePanel]
      : null;

  const isOpen = activePanel !== null;

  useEffect(() => {
    setMounted(true);
  }, []);

  function openPanel(index: number) {
    previousFocus.current =
      document.activeElement as HTMLElement;

    setActiveCategory(0);
    setActivePanel(index);
  }

  function closePanel() {
    setActivePanel(null);
  }

  // Lock background scrolling and manage keyboard focus.
  useEffect(() => {
    if (!isOpen) return;

    const oldBodyOverflow =
      document.body.style.overflow;

    const oldHtmlOverflow =
      document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const frame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActivePanel(null);
      }

      if (event.key === "Tab") {
        const elements =
          dialogRef.current?.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex="0"]'
          );

        if (!elements?.length) return;

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === first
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

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(frame);

      document.body.style.overflow = oldBodyOverflow;

      document.documentElement.style.overflow =
        oldHtmlOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

      previousFocus.current?.focus({
        preventScroll: true,
      });
    };
  }, [isOpen]);

  useEffect(() => {
    contentRef.current?.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [activeCategory, activePanel]);

  return (
    <>
      {/* Main expertise columns */}
      <div className="mt-16 md:mt-24">
        <div className="grid border-t border-[#B6A28D]/25 md:grid-cols-3">

          {expertise.map((item, index) => (
            <div
              key={item.number}
              className="group relative flex min-h-[290px] flex-col border-b border-[#B6A28D]/25 py-8 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0"
            >
              <div className="flex items-start justify-between">

                <span className="text-6xl font-light leading-none tracking-[-0.07em] text-[#B6A28D] md:text-8xl">
                  {item.number}
                </span>

                <item.icon
                  size={24}
                  strokeWidth={1}
                  className="mt-2 text-[#B6A28D]/50"
                />

              </div>

              <h3 className="mt-6 text-xs font-medium uppercase tracking-[0.15em] text-[#E0D2BF]">
                {item.title}
              </h3>

              <p className="mb-8 mt-4 max-w-xs text-sm leading-relaxed text-[#B6A28D]/75">
                {item.description}
              </p>

              <div className="mt-auto">

                {/* Animated ivory button */}
                <motion.button
                  type="button"
                  onClick={() => openPanel(index)}
                  aria-haspopup="dialog"
                  aria-expanded={activePanel === index}
                  aria-label={`Explore ${item.title}`}
                  whileHover={
                    reduceMotion
                      ? {}
                      : { y: -3, scale: 1.025 }
                  }
                  whileTap={
                    reduceMotion
                      ? {}
                      : { scale: 0.95 }
                  }
                  animate={
                    reduceMotion
                      ? {}
                      : {
                          boxShadow: [
                            "0 0 0 0px rgba(240,233,223,0)",
                            "0 0 0 6px rgba(240,233,223,0.10)",
                            "0 0 0 0px rgba(240,233,223,0)",
                          ],
                        }
                  }
                  transition={{
                    boxShadow: {
                      duration: 3.5,
                      repeat: Infinity,
                      delay: index * 0.6,
                    },
                  }}
                  className="inline-flex min-h-[50px] max-w-full cursor-pointer items-center justify-between gap-5 rounded-full bg-[#F0E9DF] py-2 pl-5 pr-2 text-[#151310] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0E9DF]"
                >
                  <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.12em]">
                    Explore Expertise
                  </span>

                  <motion.span
                    animate={
                      reduceMotion
                        ? {}
                        : {
                            rotate: [0, 0, 15, -8, 0],
                          }
                    }
                    transition={{
                      duration: 3.5,
                      repeat: Infinity,
                      delay: index * 0.6,
                      times: [0, 0.6, 0.75, 0.85, 1],
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#151310] text-[#F0E9DF]"
                  >
                    <ArrowUpRight
                      size={19}
                      strokeWidth={1.7}
                    />
                  </motion.span>

                </motion.button>

              </div>
            </div>
          ))}

        </div>
      </div>

      {/* Popup portal */}
      {mounted &&
        createPortal(
          <AnimatePresence>

            {selected && (
              <motion.div
                key="expertise-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.35,
                }}
                onClick={closePanel}
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 p-3 backdrop-blur-[12px] md:p-8"
              >

                <motion.div
                  ref={dialogRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="expertise-title"
                  data-lenis-prevent
                  initial={{
                    opacity: 0,
                    scale: reduceMotion ? 1 : 0.96,
                    y: reduceMotion ? 0 : 25,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    scale: reduceMotion ? 1 : 0.97,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={(event) =>
                    event.stopPropagation()
                  }
                  className="relative flex max-h-[90dvh] w-full max-w-[1100px] flex-col overflow-hidden rounded-sm border border-[#B6A28D]/25 bg-[#1A1713] text-[#E0D2BF] shadow-[0_30px_120px_rgba(0,0,0,0.65)]"
                >

                  {/* Modal header */}
                  <div className="shrink-0 px-5 pt-6 md:px-10 md:pt-10">

                    <div className="flex items-start justify-between gap-4">

                      <h4
                        id="expertise-title"
                        className="text-[clamp(1.65rem,4vw,3.5rem)] font-light leading-tight tracking-[-0.045em]"
                      >
                        {selected.title}
                      </h4>

                      <motion.button
                        ref={closeButtonRef}
                        type="button"
                        onClick={closePanel}
                        aria-label="Close popup"
                        whileHover={
                          reduceMotion
                            ? {}
                            : { rotate: 90 }
                        }
                        whileTap={
                          reduceMotion
                            ? {}
                            : { scale: 0.9 }
                        }
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F0E9DF] text-[#151310] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0E9DF]"
                      >
                        <X size={23} strokeWidth={1.5} />
                      </motion.button>

                    </div>

                    {/* Category tabs */}
                    <div className="mt-7 flex flex-wrap gap-2 border-b border-[#B6A28D]/20 pb-5 md:mt-9">

                      {selected.categories.map(
                        (category, index) => (
                          <button
                            key={category.name}
                            type="button"
                            aria-pressed={
                              activeCategory === index
                            }
                            onClick={() =>
                              setActiveCategory(index)
                            }
                            className={`min-h-[40px] cursor-pointer rounded-full border px-4 py-2 text-[11px] font-medium transition-colors duration-300 md:text-xs ${
                              activeCategory === index
                                ? "border-[#F0E9DF] bg-[#F0E9DF] text-[#151310]"
                                : "border-[#B6A28D]/20 text-[#B6A28D] hover:border-[#B6A28D]/70 hover:text-[#F0E9DF]"
                            }`}
                          >
                            {category.name}
                          </button>
                        )
                      )}

                    </div>

                  </div>

                  {/* Scrollable popup content */}
                  <div
                    ref={contentRef}
                    data-lenis-prevent
                    className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-5 pb-6 [scrollbar-color:#685442_transparent] [scrollbar-width:thin] md:px-10 md:pb-10"
                  >

                    <AnimatePresence mode="wait">

                      <motion.div
                        key={`${activePanel}-${activeCategory}`}
                        initial={{
                          opacity: reduceMotion ? 1 : 0,
                        }}
                        animate={{ opacity: 1 }}
                        exit={{
                          opacity: reduceMotion ? 1 : 0,
                        }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.2,
                        }}
                      >
                        <CategoryContent
                          category={
                            selected.categories[activeCategory]
                          }
                        />
                      </motion.div>

                    </AnimatePresence>

                  </div>

                </motion.div>

              </motion.div>
            )}

          </AnimatePresence>,

          document.body
        )}

    </>
  );
}
