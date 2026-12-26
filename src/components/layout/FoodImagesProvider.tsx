"use client";

import { createContext, useContext, type ReactNode } from "react";
import { foodImages } from "@/config/site";
import type { FoodImage, FoodImageId } from "@/types";

const AvailableImages = createContext<readonly FoodImageId[]>([]);

interface FoodImagesProviderProps {
  available: readonly FoodImageId[];
  children: ReactNode;
}

export function FoodImagesProvider({ available, children }: FoodImagesProviderProps) {
  return <AvailableImages value={available}>{children}</AvailableImages>;
}

export function useAvailableImages(): readonly FoodImageId[] {
  return useContext(AvailableImages);
}

/** Returns null when the photo is not in public/food. */
export function useFoodImage(id: FoodImageId): FoodImage | null {
  return useAvailableImages().includes(id) ? foodImages[id] : null;
}
