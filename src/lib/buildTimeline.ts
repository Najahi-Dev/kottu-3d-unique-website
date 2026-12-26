import { buildLayers } from "@/config/site";

/** One timeline second is one layer. */
export const buildDropDuration = 0.6;
export const buildDuration = buildLayers.length + 0.5;

/** The scroll range shared by the page and the canvas. */
export const buildScroll = { trigger: "#build", start: "top top", end: "bottom bottom" };

export function landingTime(index: number): number {
  return index + buildDropDuration;
}

export function countLanded(progress: number): number {
  return buildLayers.filter((_, index) => progress * buildDuration >= landingTime(index)).length;
}
