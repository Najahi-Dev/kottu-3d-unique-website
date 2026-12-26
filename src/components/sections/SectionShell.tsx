"use client";

import { useRef, type ReactNode } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useUiStore } from "@/store/useUiStore";
import type { SectionId } from "@/types";
import { useSceneSpace } from "./useSceneSpace";

interface SectionShellProps {
  id: SectionId;
  className?: string;
  /** Changes when text or controls are swapped, so the room for the 3D scene is measured again. */
  layoutKey?: string;
  children: ReactNode;
}

/**
 * Reports when the section is on screen, which also sets the wall colour.
 * It must not create a stacking context (no z-index, transform or opacity),
 * so the canvas can sit between its giant word and its controls.
 */
export function SectionShell({ id, className = "min-h-svh", layoutKey, children }: SectionShellProps) {
  const ref = useRef<HTMLElement>(null);
  useSceneSpace(id, ref, layoutKey);

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: ref.current,
      start: "top center",
      end: "bottom center",
      onToggle: ({ isActive }) => {
        if (isActive) useUiStore.getState().setActiveSection(id);
      },
    });
  });

  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-title`} className={`relative ${className}`}>
      {children}
    </section>
  );
}
