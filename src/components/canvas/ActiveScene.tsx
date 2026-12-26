"use client";

import { useThree } from "@react-three/fiber";
import type { ComponentType } from "react";
import { useUiStore } from "@/store/useUiStore";
import type { SectionId } from "@/types";
import { BuildScene } from "./BuildScene";
import { ChopScene } from "./ChopScene";
import { DropIn } from "./DropIn";
import { HeroScene } from "./HeroScene";
import { OrderScene } from "./OrderScene";
import { useSceneLayout } from "./useSceneLayout";

const scenes: Record<SectionId, ComponentType> = {
  hero: HeroScene,
  build: BuildScene,
  chop: ChopScene,
  order: OrderScene,
};

/** World units a scene needs from side to side. */
const sceneWidth = 4.6;
/** On phones the controls fill the lower half, so the food moves up. */
const phoneLift = 0.8;

export function ActiveScene() {
  const activeSection = useUiStore((state) => state.activeSection);
  const viewportWidth = useThree((state) => state.viewport.width);
  const layout = useSceneLayout();
  const Scene = scenes[activeSection];

  return (
    <group position-y={layout === "phone" ? phoneLift : 0} scale={Math.min(1, viewportWidth / sceneWidth)}>
      <DropIn key={activeSection}>
        <Scene />
      </DropIn>
    </group>
  );
}
