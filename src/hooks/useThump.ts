"use client";

import { useRef, type RefObject } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import type { HitSource } from "@/types";
import { useReducedMotion } from "./useReducedMotion";

/** Squashes the element each time the source reports a hit. */
export function useThump<T extends HTMLElement>(source: HitSource): RefObject<T | null> {
  const ref = useRef<T>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) return;
      const thump = gsap
        .timeline({ paused: true })
        .fromTo(ref.current, { scaleX: 1, scaleY: 1 }, { scaleX: 1.12, scaleY: 0.72, duration: 0.05 })
        .to(ref.current, { scaleX: 1, scaleY: 1, duration: 0.22, ease: "back.out(3)" });
      return source(() => thump.restart());
    },
    { dependencies: [reducedMotion, source], revertOnUpdate: true },
  );

  return ref;
}
