"use client";

import { useEffect } from "react";
import { useAvailableImages } from "@/components/layout/FoodImagesProvider";
import { buildLayers, foodImages, menu, menuOrder, sectionOrder } from "@/config/site";
import { useUiStore } from "@/store/useUiStore";
import type { FoodImageId, SectionId } from "@/types";
import { acquirePhoto, releasePhoto } from "./photoCache";

const kottuImages = menuOrder.map((id) => menu[id].image);

const sectionImages: Record<SectionId, readonly FoodImageId[]> = {
  hero: ["hotplate", ...kottuImages],
  build: ["hotplate", ...buildLayers.map((layer) => layer.image)],
  chop: ["hotplate", "blade", ...kottuImages, ...buildLayers.map((layer) => layer.image)],
  order: buildLayers.map((layer) => layer.image),
};

function neighbours(id: SectionId): SectionId[] {
  const index = sectionOrder.indexOf(id);
  return sectionOrder.filter((_, other) => Math.abs(other - index) === 1);
}

/**
 * Loads the current section's photos, then those of the sections next to it.
 * Photos that are no longer near are released.
 */
export function PhotoKeeper() {
  const activeSection = useUiStore((state) => state.activeSection);
  const available = useAvailableImages();

  useEffect(() => {
    const held: string[] = [];
    let isCurrent = true;

    const hold = (ids: readonly FoodImageId[]) =>
      Promise.all(
        ids
          .filter((id) => available.includes(id))
          .map((id) => {
            held.push(foodImages[id].src);
            return acquirePhoto(foodImages[id].src);
          }),
      );

    const visibleFirst: FoodImageId[] =
      activeSection === "hero" ? ["hotplate", menu[useUiStore.getState().kottu].image] : [...sectionImages[activeSection]];

    void hold(visibleFirst).then(() => {
      if (!isCurrent) return;
      const { canvasStatus, setCanvasStatus } = useUiStore.getState();
      if (canvasStatus === "loading") setCanvasStatus("ready");
      void hold([...sectionImages[activeSection], ...neighbours(activeSection).flatMap((id) => sectionImages[id])]);
    });

    return () => {
      isCurrent = false;
      held.forEach(releasePhoto);
    };
  }, [activeSection, available]);

  return null;
}
