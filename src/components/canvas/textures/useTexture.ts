"use client";

import { useEffect, useMemo } from "react";
import type { CanvasTexture } from "three";

/** Draws a texture once and frees it when the component goes. Pass a function that never changes. */
export function useTexture(draw: () => CanvasTexture): CanvasTexture {
  const texture = useMemo(() => draw(), [draw]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
