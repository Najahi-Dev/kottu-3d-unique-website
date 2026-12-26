"use client";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/gsap";
import { onPerfectChop, onScoredChop } from "@/store/useChopStore";

const vibrateMs = 10;

/** Shakes the picture on a Perfect and gives a tiny buzz on every hit that scores. */
export function useChopFeel(): void {
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) return;
      const shake = gsap
        .timeline({ paused: true })
        .fromTo("[data-shake]", { x: 0, y: 0 }, { x: 4, y: -3, duration: 0.03 })
        .to("[data-shake]", { x: -3, y: 2, duration: 0.04 })
        .to("[data-shake]", { x: 0, y: 0, duration: 0.07 });
      const stops = [
        onPerfectChop(() => shake.restart()),
        onScoredChop(() => {
          if ("vibrate" in navigator) navigator.vibrate(vibrateMs);
        }),
      ];
      return () => stops.forEach((stop) => stop());
    },
    { dependencies: [reducedMotion], revertOnUpdate: true },
  );
}
