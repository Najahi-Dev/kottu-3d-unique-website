"use client";

import { useDeviceTier } from "./useDeviceTier";
import { useReducedMotion } from "./useReducedMotion";

/** Steam and the swaying lamp run only on capable devices that allow motion. */
export function useAmbience(): boolean {
  const tier = useDeviceTier();
  const reducedMotion = useReducedMotion();
  return tier === "high" && !reducedMotion;
}
