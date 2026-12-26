"use client";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useUiStore } from "@/store/useUiStore";

/** The light replaces the ring with reduced motion, and when there is no 3D to draw it. */
export function useBeatLight(): boolean {
  const reducedMotion = useReducedMotion();
  const hasNoCanvas = useUiStore((state) => state.canvasStatus === "failed");
  return reducedMotion || hasNoCanvas;
}
