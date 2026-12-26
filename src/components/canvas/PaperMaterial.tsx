"use client";

import { DoubleSide, FrontSide, type Texture } from "three";

interface PaperMaterialProps {
  color: string;
  map?: Texture;
  /** Boxes hide their own back faces. Sheets show both sides. */
  isSolid?: boolean;
}

/** Card or paper. Paint order decides what covers what, as with the photos. */
export function PaperMaterial({ color, map, isSolid = false }: PaperMaterialProps) {
  return (
    <meshStandardMaterial
      color={color}
      map={map ?? null}
      roughness={0.9}
      side={isSolid ? FrontSide : DoubleSide}
      transparent
      depthTest={false}
      depthWrite={false}
    />
  );
}
