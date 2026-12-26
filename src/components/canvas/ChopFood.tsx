"use client";

import { buildLayers, chopGame, menu } from "@/config/site";
import { chopLevel } from "@/lib/chop/scoring";
import { isPresent } from "@/lib/isPresent";
import { useChopStore } from "@/store/useChopStore";
import type { MenuItemId } from "@/types";
import { ChopPile } from "./ChopPile";
import { lastChopLevel, pileCount } from "./chopPiles";

const pileIndexes = Array.from({ length: pileCount }, (_, index) => index);

/** Loose ingredients that split into smaller piles as the score rises. */
export function ChopFood({ kottu }: { kottu: MenuItemId }) {
  const level = useChopStore((state) => chopLevel(state.score, chopGame.fullyChoppedScore, lastChopLevel));
  const layers = menu[kottu].chopLayers.map((id) => buildLayers.find((layer) => layer.id === id)).filter(isPresent);

  return (
    <group>
      {pileIndexes.map((index) => {
        const layer = layers[index % layers.length];
        return layer && <ChopPile key={index} index={index} level={level} layer={layer} />;
      })}
    </group>
  );
}
