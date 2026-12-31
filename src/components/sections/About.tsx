
"use client";
import { useReducedMotion } from "@/hooks/useReducedMotion";

import { motion } from "framer-motion";
import Expertise from "@/components/sections/Expertise";

function RevealText({
  text,
  delay = 0,
  className = "",
}: {
  text: string;
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <span className="block">
      <motion.span
        initial={{
          y: reduceMotion ? 0 : 20,
        }}
        whileInView={{
          y: 0,
        }}
        viewport={{
          once: true,
          amount: 0.05,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.9,
          delay: reduceMotion ? 0 : delay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`block ${className}`}
      >
        {text}
      </motion.span>
    </span>
  );
}

export default function About() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="about"
      className="relative isolate overflow-hidden bg-[#151310] px-6 pb-20 pt-24 text-[#E0D2BF] md:px-14 md:pb-28 md:pt-28"
    >

      {/* Atmospheric background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background: `
            radial-gradient(
              ellipse at 85% 40%,
              rgba(125, 94, 64, 0.07),
              transparent 55%
            )
          `,
        }}
      />

      <div className="mx-auto max-w-[1600px]">

        {/* Section identification */}
        <div className="flex items-center justify-between pb-5 text-[10px] uppercase tracking-[0.25em] text-[#B6A28D] md:text-xs">
          <span>01 / About me</span>
        </div>

        {/* Horizontal divider */}
        <div className="h-px w-full bg-[#B6A28D]/25" />

        {/* Editorial heading */}
        <h2 className="my-10 text-[clamp(2.75rem,10vw,8rem)] font-medium uppercase leading-[0.95] tracking-[-0.065em] md:my-12">

          <RevealText text="Between" />

          <RevealText
            text="Code and"
            delay={0.08}
          />

          <RevealText
            text="Craft."
            delay={0.16}
            className="font-serif italic text-[#9C8269]"
          />

        </h2>

        {/* Personal introduction */}
        <div className="grid gap-8 md:grid-cols-12 md:gap-12">

          {/* Editorial statement */}
          <motion.div
            initial={{
              y: reduceMotion ? 0 : 15,
            }}
            whileInView={{
              y: 0,
            }}
            viewport={{
              once: true,
              amount: 0.05,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.8,
            }}
            className="md:col-span-4"
          >

            <div className="space-y-2 text-[10px] uppercase leading-relaxed tracking-[0.2em] text-[#B6A28D] md:text-xs">
              <p>The digital.</p>
              <p>The physical.</p>
              <p>The space between.</p>
            </div>

          </motion.div>

          {/* Biography */}
          <motion.div
            initial={{
              y: reduceMotion ? 0 : 20,
            }}
            whileInView={{
              y: 0,
            }}
            viewport={{
              once: true,
              amount: 0.05,
            }}
            transition={{
              duration: reduceMotion ? 0 : 1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="space-y-6 md:col-span-8"
          >

            <p className="max-w-4xl text-xl font-light leading-[1.5] tracking-[-0.025em] text-[#E0D2BF] md:text-3xl lg:text-4xl">
              I&apos;m Fahad Siam, a software developer and
              manufacturing professional based in Toronto,
              Canada. My work connects digital innovation
              with real-world precision.
            </p>

            <p className="max-w-2xl text-base font-light leading-[1.8] text-[#B6A28D] md:text-lg">
              From writing code to operating industrial
              machinery, I am driven by curiosity,
              craftsmanship and the desire to build things
              that matter. I believe technology and
              craftsmanship are not separate disciplines,
              but different expressions of the same
              creative instinct.
            </p>

            <p className="max-w-2xl text-base font-light leading-[1.8] text-[#B6A28D] md:text-lg">
              My background in computer programming,
              database development, cabinetry and precision
              manufacturing gives me a perspective that
              bridges the digital and physical worlds.
            </p>

          </motion.div>

        </div>

        {/* Interactive technical expertise */}
        <Expertise />

      </div>

    </section>
  );
}
