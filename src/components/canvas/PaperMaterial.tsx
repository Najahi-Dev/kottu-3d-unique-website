"use client";

import { DoubleSide, FrontSide } from "three";

interface PaperMaterialProps {
  color: string;
  /** Boxes hide their own back faces. Sheets show both sides. */
  isSolid?: boolean;
}

/** Card or paper. Paint order decides what covers what, as with the photos. */
export function PaperMaterial({ color, isSolid = false }: PaperMaterialProps) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={0.9}
      side={isSolid ? FrontSide : DoubleSide}
      transparent
      depthTest={false}
      depthWrite={false}
    />
  );
}
