
"use client";
import { useReducedMotion } from "@/hooks/useReducedMotion";

import { useId, useRef } from "react";
import { motion, useInView } from "framer-motion";

const trails = [
  {
    path: "M -200 100 C 250 -100, 350 250, 650 420 S 1200 850, 1800 500",
    duration: 12,
    delay: 0,
    opacity: 0.65,
    length: 0.16,
  },
  {
    path: "M -200 650 C 250 400, 450 350, 700 180 S 1300 20, 1800 120",
    duration: 15,
    delay: 3,
    opacity: 0.45,
    length: 0.13,
  },
  {
    path: "M 100 1100 C 350 550, 750 350, 1100 300 S 1500 180, 1800 -100",
    duration: 11,
    delay: 1,
    opacity: 0.7,
    length: 0.19,
  },
  {
    path: "M -200 200 C 350 80, 900 20, 1800 150",
    duration: 17,
    delay: 5,
    opacity: 0.35,
    length: 0.12,
  },
  {
    path: "M -200 400 C 350 100, 800 350, 1100 550 S 1500 800, 1800 650",
    duration: 13,
    delay: 2,
    opacity: 0.55,
    length: 0.15,
  },
  {
    path: "M -200 900 C 200 750, 500 600, 750 350 S 1200 50, 1800 -50",
    duration: 16,
    delay: 4,
    opacity: 0.4,
    length: 0.18,
  },
];

export default function LightTrail() {
  const reduceMotion = useReducedMotion();
  const glowId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.1 });

  if (reduceMotion) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {inView && <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter
            id={glowId}
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {trails.map((trail, index) => (
          <g key={index}>
            {/* Soft atmospheric glow */}
            <motion.path
              d={trail.path}
              fill="none"
              stroke="#B98AFF"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              filter={`url(#${glowId})`}
              initial={{
                pathLength: trail.length,
                pathOffset: -trail.length,
                opacity: 0,
              }}
              animate={{
                pathOffset: [-trail.length, 1],
                opacity: [
                  0,
                  trail.opacity * 0.6,
                  trail.opacity * 0.6,
                  0,
                ],
              }}
              transition={{
                duration: trail.duration,
                delay: trail.delay,
                repeat: Infinity,
                repeatDelay: 1,
                ease: "linear",
              }}
            />

            {/* Ultra-thin travelling light */}
            <motion.path
              d={trail.path}
              fill="none"
              stroke="#F1DFFF"
              strokeWidth="0.6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{
                pathLength: trail.length,
                pathOffset: -trail.length,
                opacity: 0,
              }}
              animate={{
                pathOffset: [-trail.length, 1],
                opacity: [
                  0,
                  trail.opacity,
                  trail.opacity,
                  0,
                ],
              }}
              transition={{
                duration: trail.duration,
                delay: trail.delay,
                repeat: Infinity,
                repeatDelay: 1,
                ease: "linear",
              }}
            />
          </g>
        ))}
      </svg>}
    </div>
  );
}
