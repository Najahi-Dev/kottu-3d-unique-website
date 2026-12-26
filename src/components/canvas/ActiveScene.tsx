"use client";

import type { ComponentType } from "react";
import { useUiStore } from "@/store/useUiStore";
import type { SectionId } from "@/types";
import { BuildScene } from "./BuildScene";
import { ChopScene } from "./ChopScene";
import { DropIn } from "./DropIn";
import { HeroScene } from "./HeroScene";
import { OrderScene } from "./OrderScene";

const scenes: Record<SectionId, ComponentType> = {
  hero: HeroScene,
  build: BuildScene,
  chop: ChopScene,
  order: OrderScene,
};

export function ActiveScene() {
  const activeSection = useUiStore((state) => state.activeSection);
  const Scene = scenes[activeSection];

  return (
    <DropIn key={activeSection}>
      <Scene />
    </DropIn>
  );
}
