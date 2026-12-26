"use client";

import { buildLayers, menu } from "@/config/site";
import { isPresent } from "@/lib/isPresent";
import type { MenuItemId } from "@/types";
import { LayerCutout } from "./LayerCutout";

const pileCount = 7;
const goldenAngle = 2.4;
const pileWidth = 0.82;

/** Finished kottu without its pan: small mixed piles, back ones first. */
const piles = Array.from({ length: pileCount }, (_, index) => {
  const distance = Math.sqrt((index + 0.4) / pileCount);
  return { index, x: Math.cos(index * goldenAngle) * distance * 0.42, y: Math.sin(index * goldenAngle) * distance * 0.22 };
}).sort((a, b) => b.y - a.y);

export function KottuHeap({ kottu, order }: { kottu: MenuItemId; order: number }) {
  const layers = menu[kottu].chopLayers.map((id) => buildLayers.find((layer) => layer.id === id)).filter(isPresent);
  return (
    <group>
      {piles.map(({ index, x, y }, depth) => {
        const layer = layers[index % layers.length];
        return (
          layer && (
            <group key={index} position={[x, y, 0]} scale={pileWidth}>
              <LayerCutout layer={layer} order={order + depth * 0.05} />
            </group>
          )
        );
      })}
    </group>
  );
}
