"use client";

import { useEffect, useRef } from "react";
import { readBeatProgress } from "@/lib/chop/chopSession";
import { gsap } from "@/lib/gsap";

/** Fills up slowly and is brightest exactly on the beat. At most two gentle pulses a second. */
export function BeatLight() {
  const light = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      if (light.current) light.current.style.opacity = String((readBeatProgress() ?? 0) ** 2);
    };
    gsap.ticker.add(update);
    return () => gsap.ticker.remove(update);
  }, []);

  return (
    <div aria-hidden className="beat-light pointer-events-none relative self-center bg-wall">
      <div ref={light} data-beat-light />
    </div>
  );
}
