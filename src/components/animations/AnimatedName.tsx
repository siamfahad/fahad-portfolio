
"use client";
import { useReducedMotion } from "@/hooks/useReducedMotion";

import {
  motion,
  useScroll,
  useTransform,
  useSpring,
} from "framer-motion";

export default function AnimatedName() {
  const { scrollY } = useScroll();
  const reduceMotion = useReducedMotion();

  const scale = useTransform(
    scrollY,
    [0, 280],
    [1, 0.3]
  );

  const smoothScale = useSpring(scale, {
    stiffness: 160,
    damping: 30,
    mass: 0.6,
  });

  return (
    <motion.a
      href="#home"
      aria-label="Fahad Siam — Home"
      style={{
        scale: reduceMotion ? scale : smoothScale,
        transformOrigin: "top left",
      }}
      className="fixed left-6 top-6 z-[60] block w-[clamp(140px,26vw,460px)] md:left-14 md:top-8"
    >
      <motion.div
        initial={{
          opacity: 0,
          y: reduceMotion ? 0 : -20,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 1.4,
          delay: reduceMotion ? 0 : 0.2,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <svg
          viewBox="0 0 460 222"
          xmlns="http://www.w3.org/2000/svg"
          className="block h-auto w-full overflow-visible"
          aria-hidden="true"
        >
          {/* Main wordmark */}
          <g
            fill="#B6A28D"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="600"
            letterSpacing="-6"
          >
            <text
              x="0"
              y="95"
              fontSize="126"
              textLength="460"
              lengthAdjust="spacingAndGlyphs"
            >
              FAHAD
            </text>

            <text
              x="0"
              y="192"
              fontSize="126"
              textLength="460"
              lengthAdjust="spacingAndGlyphs"
            >
              SIAM
            </text>
          </g>

          {/* Japanese signature */}
          <g
            fill="#B6A28D"
            fontFamily="'Noto Sans JP', 'Yu Gothic', Meiryo, sans-serif"
            fontSize="15"
            fontWeight="400"
            opacity="0.8"
          >
            <text x="2" y="218">
              ファハド
            </text>

            <circle
              cx="230"
              cy="212"
              r="2"
            />

            <text
              x="458"
              y="218"
              textAnchor="end"
            >
              シアム
            </text>
          </g>
        </svg>
      </motion.div>
    </motion.a>
  );
}
