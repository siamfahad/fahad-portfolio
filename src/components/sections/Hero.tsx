
"use client";
import { useReducedMotion } from "@/hooks/useReducedMotion";

import Image from "next/image";
import { motion } from "framer-motion";
import LightTrail from "@/components/animations/LightTrail";

function CinematicText({
  text,
  delay = 0,
}: {
  text: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <span className="block whitespace-nowrap" aria-label={text}>
      {text.split("").map((letter, index) => (
        <motion.span
          key={index}
          aria-hidden="true"
          initial={{
            opacity: 0,
            y: reduceMotion ? 0 : 12,
            filter: reduceMotion ? "blur(0px)" : "blur(8px)",
          }}
          animate={{
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.9,
            delay: reduceMotion ? 0 : delay + index * 0.045,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {letter === " " ? "\u00A0" : letter}
        </motion.span>
      ))}
    </span>
  );
}

export default function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[max(620px,80svh)] md:min-h-[max(680px,88svh)] items-center justify-center overflow-hidden bg-[#151310]"
    >
      <h1 className="sr-only">Fahad Siam — Software Developer and Manufacturing Professional</h1>
      {/* Cinematic background image */}
      <motion.div
        initial={{
          opacity: 0,
          scale: reduceMotion ? 1 : 1.06,
        }}
        animate={{
          opacity: 1,
          scale: 1,
        }}
        transition={{
          duration: reduceMotion ? 0 : 2.2,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="absolute inset-0 -z-30"
      >
        <Image
          src="/hero-cover.webp"
          alt="Software development and precision woodworking"
          fill
          preload
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      {/* Background colour overlay */}
      <div className="absolute inset-0 -z-20 bg-black/25" />

      {/* Cinematic lighting */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `
            radial-gradient(
              ellipse at center,
              rgba(0,0,0,0.48),
              transparent 65%
            ),
            linear-gradient(
              to bottom,
              rgba(0,0,0,0.45),
              transparent 25%,
              transparent 75%,
              rgba(0,0,0,0.65)
            )
          `,
        }}
      />

      {/* Animated flowing light streaks */}
      <div className="hidden md:block"><LightTrail /></div>

      {/* Main cinematic typography */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center text-[#E0D2BF]">

        {/* Software development */}
        <div className="text-[13px] font-normal uppercase leading-[2.1] tracking-[0.45em] sm:text-[17px] md:text-[21px]">
          <CinematicText text="SOFTWARE" delay={0.5} />
          <CinematicText text="DEVELOPMENT" delay={0.8} />
        </div>

        {/* Animated diagonal divider */}
        <div className="my-8 flex h-14 items-center justify-center md:my-10 md:h-20">
          <div className="rotate-45">
            <motion.div
              initial={{
                scaleY: 0,
                opacity: 0,
              }}
              animate={{
                scaleY: 1,
                opacity: 1,
              }}
              transition={{
                duration: reduceMotion ? 0 : 1,
                delay: reduceMotion ? 0 : 1.5,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="h-14 w-px origin-bottom bg-[#D8C5AE] md:h-20"
            />
          </div>
        </div>

        {/* Manufacturing expertise */}
        <div className="text-[10px] font-normal uppercase leading-[2.5] tracking-[0.35em] sm:text-[13px] md:text-[16px]">
          <CinematicText text="CABINETRY" delay={1.9} />
          <CinematicText text="EDGEBANDING" delay={2.1} />
          <CinematicText text="CNC & PANEL SAW" delay={2.3} />
          <CinematicText text="MANUFACTURING" delay={2.5} />
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: reduceMotion ? 0 : 1,
          delay: reduceMotion ? 0 : 3.2,
        }}
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-4"
      >
        <span className="whitespace-nowrap text-[10px] uppercase tracking-[0.3em] text-[#D8C5AE]/80">
          Scroll to explore
        </span>

        <div className="relative h-12 w-px overflow-hidden bg-[#D8C5AE]/15">
          <motion.div
            initial={{
              y: reduceMotion ? "0%" : "-100%",
            }}
            animate={{
              y: reduceMotion ? "0%" : ["-100%", "100%"],
            }}
            transition={{
              duration: reduceMotion ? 0 : 1.8,
              repeat: reduceMotion ? 0 : Infinity,
              ease: "easeInOut",
              repeatDelay: 0.3,
            }}
            className="absolute inset-0 bg-[#D8C5AE]"
          />
        </div>
      </motion.div>
    </section>
  );
}
