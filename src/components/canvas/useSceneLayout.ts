"use client";

import { useThree } from "@react-three/fiber";

export type SceneLayout = "phone" | "tablet" | "desktop";

/** Matches the md and lg breakpoints the page layout uses. */
export function useSceneLayout(): SceneLayout {
  return useThree(({ size }) => {
    if (size.width < 768) return "phone";
    return size.width < 1024 ? "tablet" : "desktop";
  });
}
