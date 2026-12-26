"use client";

import { useRef, type ReactNode } from "react";
import { sections } from "@/config/site";
import { useAmbience } from "@/hooks/useAmbience";
import { gsap, useGSAP } from "@/lib/gsap";
import { lamp } from "@/lib/lamp";
import { toneStyle } from "@/lib/toneStyle";
import { useUiStore } from "@/store/useUiStore";

/**
 * Paints one wall behind the whole site. The wall and text colours change
 * together, so text stays readable while two sections share the screen.
 */
export function Stage({ children }: { children: ReactNode }) {
  const activeSection = useUiStore((state) => state.activeSection);
  const glow = useRef<HTMLDivElement>(null);
  const isSwaying = useAmbience();

  useGSAP(
    () => {
      if (!isSwaying) return;
      const setRotation = gsap.quickSetter(glow.current, "rotation", "deg");
      gsap.fromTo(
        lamp,
        { sway: -1 },
        {
          sway: 1,
          duration: 4,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          onUpdate: () => setRotation(lamp.sway * -5),
        },
      );
    },
    { dependencies: [isSwaying], revertOnUpdate: true },
  );

  return (
    <div className="stage text-ink" style={toneStyle(sections[activeSection].tone)}>
      <div aria-hidden className="fixed inset-x-0 top-0 z-0 h-lvh overflow-hidden bg-wall">
        <div ref={glow} className="lamp-glow" />
        <div className="wall-grain" />
        <div className="wall-vignette" />
      </div>
      {children}
    </div>
  );
}
