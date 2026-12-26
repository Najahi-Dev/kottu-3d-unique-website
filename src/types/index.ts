import type { BeatPlan } from "@/lib/chop/beats";
import type { ScoringRules } from "@/lib/chop/scoring";

export type SectionId = "hero" | "build" | "chop" | "order";
export type MenuItemId = "chicken" | "cheese" | "egg" | "vegetable";
export type LayerId = "roti" | "veg" | "egg" | "chicken" | "cheese";
export type FoodImageId =
  | "kottu-chicken"
  | "kottu-cheese"
  | "kottu-egg"
  | "kottu-veg"
  | "layer-roti"
  | "layer-veg"
  | "layer-egg"
  | "layer-chicken"
  | "layer-cheese"
  | "hotplate"
  | "blade";
export type AudioFileId = "chop-left" | "chop-right" | "sizzle";
/** Paper is always made in code. */
export type SoundId = AudioFileId | "paper";
export type ChopPhase = "idle" | "countdown" | "playing" | "result";
/** The order section: filling in, watching it get packed, done. */
export type CheckoutPhase = "editing" | "packing" | "packed";
export type RankId = "trainee" | "night-shift" | "kottu-baas";
export type Side = "left" | "right";
export type DeviceTier = "low" | "high";
export type CanvasStatus = "loading" | "ready" | "failed";
/** -1 is the previous item, 1 is the next one. */
export type Direction = -1 | 1;

/** A background colour and the text colour that is readable on it. */
export interface Tone {
  wall: string;
  ink: string;
}

/** A transparent cut-out in public/food. Width and height are the expected pixels. */
export interface FoodImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/** The 3D shape that stands in while a photo is missing. */
export type PartSpec =
  | { shape: "box"; size: [width: number, height: number, depth: number]; color: string }
  | { shape: "cylinder"; radius: number; height: number; color: string }
  | { shape: "sphere"; radius: number; color: string };

export interface MenuItem {
  id: MenuItemId;
  name: string;
  word: string;
  line: string;
  price: number;
  image: FoodImageId;
  /** Colours of the stand-in shapes. */
  colors: readonly string[];
  /** What lies on the plate at the start of the chop game. */
  chopLayers: readonly LayerId[];
}

export interface BuildLayer {
  id: LayerId;
  label: string;
  image: FoodImageId;
  part: PartSpec;
}

export interface SectionConfig {
  navLabel: string;
  tone: Tone;
}

export interface Rank {
  id: RankId;
  name: string;
  minScore: number;
  line: string;
}

export interface ChopGameConfig {
  plan: BeatPlan;
  rules: ScoringRules;
  ranks: readonly Rank[];
  /** The score at which the food looks completely chopped. */
  fullyChoppedScore: number;
}

/** Calls the listener on every hit and returns an unsubscribe function. */
export type HitSource = (listener: () => void) => () => void;
