import type { CSSProperties } from "react";
import type { Tone } from "@/types";

/** Feeds the bg-wall and text-ink utilities for everything inside the element. */
export function toneStyle(tone: Tone): CSSProperties {
  return { "--wall": tone.wall, "--ink": tone.ink };
}
