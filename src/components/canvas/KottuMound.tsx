"use client";

import { useRef } from "react";
import type { Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useGSAP } from "@/lib/gsap";
import { isPresent } from "@/lib/isPresent";
import type { HitSource, PartSpec } from "@/types";
import { canvasTimeline } from "./canvasTimeline";
import { FoodPart } from "./FoodPart";

interface Bit {
  createPart: (color: string) => PartSpec;
  position: [number, number, number];
  rotation: [number, number, number];
}

const bitCount = 44;
const moundRadius = 1.35;
const moundHeight = 0.95;
const goldenAngle = 2.4;

function createBit(index: number): Bit {
  const spread = Math.sqrt((index + 0.5) / bitCount);
  const angle = index * goldenAngle;
  return {
    createPart: (color) =>
      index % 6 === 2 ? { shape: "sphere", radius: 0.2, color } : { shape: "box", size: [0.58, 0.16, 0.36], color },
    position: [
      Math.cos(angle) * spread * moundRadius,
      (1 - spread * spread) * moundHeight,
      Math.sin(angle) * spread * moundRadius,
    ],
    rotation: [Math.sin(index * 3) * 0.5, angle, Math.cos(index * 5) * 0.5],
  };
}

const bits = Array.from({ length: bitCount }, (_, index) => createBit(index));

interface KottuMoundProps {
  colors: readonly string[];
  order?: number;
  hitSource?: HitSource;
}

/** A pile of chopped kottu. With a hit source, the bits jump on every hit. */
export function KottuMound({ colors, order, hitSource }: KottuMoundProps) {
  const groups = useRef<(Group | null)[]>([]);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !hitSource) return;
      const jump = canvasTimeline({ paused: true });
      groups.current.filter(isPresent).forEach((group, index) => {
        const restY = group.position.y;
        const height = 0.25 + ((index * 7) % 10) * 0.05;
        jump
          .fromTo(group.position, { y: restY }, { y: restY + height, duration: 0.09, ease: "power2.out" }, 0)
          .to(group.position, { y: restY, duration: 0.13, ease: "power2.in" }, 0.09);
      });
      return hitSource(() => jump.restart());
    },
    { dependencies: [reducedMotion, hitSource], revertOnUpdate: true },
  );

  return (
    <group>
      {bits.map((bit, index) => (
        <group
          key={index}
          ref={(node) => {
            groups.current[index] = node;
          }}
          position={bit.position}
          rotation={bit.rotation}
        >
          <FoodPart part={bit.createPart(colors[index % colors.length] ?? "")} order={order} />
        </group>
      ))}
    </group>
  );
}
