"use client";

import { useRef, useState } from "react";
import { AddToOrderButton } from "@/components/ui/AddToOrderButton";
import { Price } from "@/components/ui/Price";
import { buildLayers, builtItemId, copy, menu } from "@/config/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { shouldPlayLayer } from "@/lib/audio/layerSound";
import { playLayer } from "@/lib/audio/sounds";
import { buildScroll, countLanded } from "@/lib/buildTimeline";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { GiantWord } from "./GiantWord";
import { SectionShell } from "./SectionShell";

/**
 * Pinned with sticky layers instead of one pinned box: a pinned box becomes a
 * stacking context and would push the controls behind the canvas.
 */
export function Build() {
  // Starts complete, so nothing is hidden without scripts or with reduced motion.
  const [scrolledCount, setScrolledCount] = useState(buildLayers.length);
  const previousCount = useRef(buildLayers.length);
  const lastSound = useRef(0);
  const reducedMotion = useReducedMotion();
  const landed = reducedMotion ? buildLayers.length : scrolledCount;
  const isComplete = landed === buildLayers.length;
  const item = menu[builtItemId];

  useGSAP(
    () => {
      if (reducedMotion) return;
      const update = ({ progress }: ScrollTrigger) => {
        const count = countLanded(progress);
        previousCount.current = count;
        setScrolledCount(count);
      };
      const updateWithSound = (trigger: ScrollTrigger) => {
        const count = countLanded(trigger.progress);
        const now = performance.now() / 1000;
        const check = {
          previousCount: previousCount.current,
          count,
          velocity: trigger.getVelocity(),
          secondsSinceLast: now - lastSound.current,
        };
        if (shouldPlayLayer(check)) {
          lastSound.current = now;
          playLayer(count - 1);
        }
        update(trigger);
      };
      ScrollTrigger.create({ ...buildScroll, onUpdate: updateWithSound, onRefresh: update });
    },
    { dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <SectionShell id="build" className="h-[450svh] motion-reduce:h-svh">
      <div className="sticky top-0 z-10 h-svh">
        <GiantWord word={String(landed)} className="[--word-height:62svh] lg:items-center lg:justify-start lg:pl-[10vw] lg:pt-0" />
      </div>
      <div className="sticky top-0 z-30 -mt-[100svh] h-svh">
        <div className="section-ui justify-end">
          <h2 id="build-title" className="sr-only">
            {copy.build.title}
          </h2>
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-3">
              <p className="text-lg font-bold leading-snug md:text-xl">{copy.build.line}</p>
              <ol aria-label={copy.build.layersLabel} className="flex flex-wrap gap-1.5">
                {buildLayers.map((layer, index) => (
                  <li
                    key={layer.id}
                    className="layer-tag"
                    data-landed={index < landed}
                    aria-current={index === landed - 1 ? "step" : undefined}
                  >
                    {layer.label}
                  </li>
                ))}
              </ol>
            </div>
            <div className={`flex items-center gap-4 md:w-80 md:flex-col md:items-stretch ${isComplete ? "landed" : "invisible"}`}>
              <p className="leading-tight md:flex md:items-baseline md:justify-between">
                {item.name}
                <Price amount={item.price} className="block text-xl font-bold" />
              </p>
              <AddToOrderButton itemId={item.id} className="flex-1" />
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
