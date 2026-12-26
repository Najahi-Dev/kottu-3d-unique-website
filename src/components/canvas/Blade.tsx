"use client";

import { sceneColors } from "@/config/site";
import { FoodPart } from "./FoodPart";

/** A flat kottu blade with its cutting edge at y = 0. */
export function Blade({ order }: { order: number }) {
  return (
    <group>
      <FoodPart part={{ shape: "box", size: [1, 0.75, 0.06], color: sceneColors.blade }} order={order} />
      <group position-y={0.7}>
        <FoodPart part={{ shape: "box", size: [0.8, 0.22, 0.2], color: sceneColors.bladeHandle }} order={order} />
      </group>
    </group>
  );
}
