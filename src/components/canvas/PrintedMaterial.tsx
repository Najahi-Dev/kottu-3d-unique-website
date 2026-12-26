"use client";

import { FrontSide, type Side, type Texture } from "three";

/** Shows a drawn texture exactly as painted, light included. Paint order decides what covers what. */
export function PrintedMaterial({ map, side = FrontSide }: { map: Texture; side?: Side }) {
  return <meshBasicMaterial map={map} side={side} transparent toneMapped={false} depthTest={false} depthWrite={false} />;
}
