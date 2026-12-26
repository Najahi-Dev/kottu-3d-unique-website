"use client";

import { useRef, type ReactNode } from "react";
import type { Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useGSAP } from "@/lib/gsap";
import { canvasTimeline } from "./canvasTimeline";

/** Drops its content onto the counter: fast fall, small squash, quick settle. */
export function DropIn({ children }: { children: ReactNode }) {
  const ref = useRef<Group>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const group = ref.current;
      if (!group || reducedMotion) return;
      canvasTimeline()
        .from(group.position, { y: 5, duration: 0.28, ease: "power2.in" })
        .to(group.scale, { x: 1.08, y: 0.86, z: 1.08, duration: 0.06 })
        .to(group.scale, { x: 1, y: 1, z: 1, duration: 0.24, ease: "back.out(3)" });
    },
    { dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return <group ref={ref}>{children}</group>;
}
