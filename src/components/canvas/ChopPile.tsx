"use client";

import { useRef } from "react";
import type { Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useGSAP } from "@/lib/gsap";
import { onChop } from "@/store/useChopStore";
import type { BuildLayer } from "@/types";
import { canvasTimeline } from "./canvasTimeline";
import { parentPile, placePile } from "./chopPiles";
import { LayerCutout } from "./LayerCutout";

interface ChopPileProps {
  index: number;
  level: number;
  layer: BuildLayer;
}

const firstOrder = 5;

/** One pile of an ingredient. It shrinks and moves when the food is chopped further. */
export function ChopPile({ index, level, layer }: ChopPileProps) {
  const spot = useRef<Group>(null);
  const body = useRef<Group>(null);
  const reducedMotion = useReducedMotion();
  const placement = placePile(index, level);
  // Piles nearer the front edge are painted over those behind them.
  const order = firstOrder - (placement?.y ?? 0) * 2;

  useGSAP(
    () => {
      if (!spot.current) return;
      const { position, scale } = spot.current;
      const target = placePile(index, level);
      if (!target) {
        const parent = placePile(parentPile(index), level);
        position.set(parent?.x ?? 0, parent?.y ?? 0, 0);
        scale.setScalar(0.001);
        return;
      }
      const duration = reducedMotion ? 0 : 0.22;
      canvasTimeline()
        .to(position, { x: target.x, y: target.y, duration, ease: "power2.out" }, 0)
        .to(scale, { x: target.width, y: target.width, z: target.width, duration, ease: "back.out(2)" }, 0);
    },
    { dependencies: [index, level, reducedMotion] },
  );

  useGSAP(
    () => {
      if (reducedMotion || !body.current) return;
      const height = 0.12 + ((index * 7) % 10) * 0.03;
      const jump = canvasTimeline({ paused: true })
        .fromTo(body.current.position, { y: 0 }, { y: height, duration: 0.08, ease: "power2.out" })
        .to(body.current.position, { y: 0, duration: 0.12, ease: "power2.in" });
      return onChop(() => jump.restart());
    },
    { dependencies: [index, reducedMotion], revertOnUpdate: true },
  );

  return (
    <group ref={spot}>
      <group ref={body}>
        <LayerCutout layer={layer} order={order} />
      </group>
    </group>
  );
}
