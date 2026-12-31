
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

import AnimatedName from "@/components/animations/AnimatedName";
import LiveClock from "@/components/ui/LiveClock";

const links = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Work", href: "#work" },
  { label: "Secret", href: "/secret" },
];

function AnimatedText({ text }: { text: string }) {
  return (
    <motion.span
      initial="initial"
      whileHover="hovered"
      className="relative inline-flex overflow-hidden whitespace-nowrap leading-[1.2]"
    >
      <span aria-hidden="true" className="inline-flex">
        {text.split("").map((letter, i) => (
          <motion.span
            key={i}
            variants={{
              initial: { y: "0%" },
              hovered: { y: "-100%" },
            }}
            transition={{
              duration: 0.45,
              ease: [0.76, 0, 0.24, 1],
              delay: i * 0.035,
            }}
            className="inline-block"
          >
            {letter === " " ? "\u00A0" : letter}
          </motion.span>
        ))}
      </span>

      <span
        aria-hidden="true"
        className="absolute inset-0 inline-flex"
      >
        {text.split("").map((letter, i) => (
          <motion.span
            key={i}
            variants={{
              initial: { y: "100%" },
              hovered: { y: "0%" },
            }}
            transition={{
              duration: 0.45,
              ease: [0.76, 0, 0.24, 1],
              delay: i * 0.035,
            }}
            className="inline-block"
          >
            {letter === " " ? "\u00A0" : letter}
          </motion.span>
        ))}
      </span>

      <span className="sr-only">{text}</span>
    </motion.span>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 90);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <>
      {/* Fixed animated wordmark */}
      <AnimatedName />

      {/* Clock — only at the top of the homepage */}
      <div className="pointer-events-none absolute left-1/2 top-10 z-40 hidden -translate-x-1/2 xl:block">
        <LiveClock />
      </div>

      {/* Fixed navigation */}
      <motion.header
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.9,
          delay: 0.3,
          ease: "easeOut",
        }}
        className={`pointer-events-none fixed left-0 top-0 z-50 w-full text-[#D8C5AE] transition-colors duration-200 ${scrolled || menuOpen ? "bg-[#151310]/95 border-b border-[#B6A28D]/15" : "bg-transparent"}`}
      >
        <nav className="relative flex items-start justify-end px-6 py-8 md:px-14 md:py-10">

          {/* Desktop navigation */}
          <div className="pointer-events-auto hidden items-center gap-6 md:flex lg:gap-8 xl:gap-10">
            {links.map((link, index) => (
              <motion.a
                key={link.label}
                href={link.href}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.4 + index * 0.1,
                }}
                className="text-[12px] font-semibold uppercase tracking-[0.04em] transition-colors duration-300 hover:text-white"
              >
                <AnimatedText text={link.label} />
              </motion.a>
            ))}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="pointer-events-auto min-h-11 px-2 -my-3 text-xs font-medium uppercase tracking-widest md:hidden"
          >
            <AnimatedText
              text={menuOpen ? "Close −" : "Menu +"}
            />
          </button>
        </nav>

        {/* Mobile navigation */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="mobile-navigation"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{
                duration: 0.4,
                ease: [0.76, 0, 0.24, 1],
              }}
              className="pointer-events-auto flex flex-col items-end gap-8 bg-[#151310] px-6 pb-12 pt-24 md:hidden"
            >
              {links.map((link, index) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.08,
                  }}
                  className="text-4xl font-medium uppercase tracking-tight"
                >
                  <AnimatedText text={link.label} />
                </motion.a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
