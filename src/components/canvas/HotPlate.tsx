"use client";

import { sceneColors } from "@/config/site";
import { FoodItem } from "./FoodItem";
import { FoodPart } from "./FoodPart";

/** The cooking surface is at y = 0. */
export function HotPlate() {
  return (
    <FoodItem
      image="hotplate"
      width={4.3}
      order={0}
      anchor="centre"
      fallback={
        <group position-y={-0.26}>
          <FoodPart part={{ shape: "cylinder", radius: 2.05, height: 0.18, color: sceneColors.plateRim }} />
          <group position-y={0.08}>
            <FoodPart part={{ shape: "cylinder", radius: 1.9, height: 0.18, color: sceneColors.plate }} />
          </group>
        </group>
      }
    />
  );
}
