"use client";

import { useRef } from "react";
import { brand, chromeTone } from "@/config/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/gsap";
import { toneStyle } from "@/lib/toneStyle";
import { useUiStore } from "@/store/useUiStore";

const letterDelay = 45;

/**
 * Letters land on the plate line, then the logo flies to the nav once the first
 * food is ready. CSS hides everything after 2.5s, even if scripts never load.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLParagraphElement>(null);
  const isReady = useUiStore((state) => state.canvasStatus !== "loading");
  const reducedMotion = useReducedMotion();

  useGSAP(
    (_, contextSafe) => {
      if (!isReady || !contextSafe) return;
      const leave = contextSafe(() => {
        const target = document.querySelector("[data-nav-brand]")?.getBoundingClientRect();
        const start = logo.current?.getBoundingClientRect();
        if (reducedMotion || !target || !start) {
          gsap.set(root.current, { autoAlpha: 0 });
          return;
        }
        gsap
          .timeline()
          .to(".preloader-line", { scaleX: 0, duration: 0.12 })
          .to(logo.current, {
            x: target.left - start.left,
            y: target.top - start.top,
            scale: target.height / start.height,
            transformOrigin: "0 0",
            duration: 0.32,
            ease: "power3.inOut",
          })
          .to(root.current, { backgroundColor: "transparent", duration: 0.25 }, "<0.05")
          .set(root.current, { autoAlpha: 0 });
      });

      let isCurrent = true;
      const letters = logo.current?.getAnimations({ subtree: true }) ?? [];
      void Promise.allSettled(letters.map((letter) => letter.finished)).then(() => {
        if (isCurrent) leave();
      });
      return () => {
        isCurrent = false;
      };
    },
    { scope: root, dependencies: [isReady, reducedMotion] },
  );

  return (
    <div
      ref={root}
      aria-hidden
      className="preloader pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-wall text-ink"
      style={toneStyle(chromeTone)}
    >
      <p ref={logo} className="whitespace-pre font-display text-5xl leading-none md:text-7xl">
        {[...brand.name].map((letter, index) => (
          <span key={index} className="preloader-letter" style={{ animationDelay: `${index * letterDelay}ms` }}>
            {letter}
          </span>
        ))}
      </p>
      <div className="preloader-line mt-1 h-2 w-72 rounded-full bg-ink md:w-md" />
    </div>
  );
}
