
"use client";
import { useReducedMotion } from "@/hooks/useReducedMotion";

import { ReactLenis } from "lenis/react";

import type { ReactNode } from "react";

import "lenis/dist/lenis.css";

interface SmoothScrollProps {
  children: ReactNode;
}

export default function SmoothScroll({
  children,
}: SmoothScrollProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        lerp: 0.075,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1,
        syncTouch: false,
        infinite: false,
        anchors: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
