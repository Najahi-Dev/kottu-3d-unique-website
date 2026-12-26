import { maxParcels } from "@/lib/order/parcels";
import type { CheckoutPhase } from "@/types";
import type { SceneLayout } from "./useSceneLayout";

export const bagWidth = 1.5;
export const bagHeight = 1.3;
export const foldHeight = 0.36;
export const bagBaseY = -0.35;
export const counterY = -0.62;
/** The camera looks down from 2.6 up and 9 away. Leaning back by the same angle keeps the set square to it. */
export const faceCamera = -Math.atan(2.6 / 9);

/** Paint order. Parcels inside the bag go between its back and its front. */
export const bagOrder = { shadow: 1, back: 2, openFold: 2.5, inside: 3, front: 4, closedFold: 5, stamp: 6 };
const firstSlotOrder = 10;
const ordersPerSlot = 6;

export function slotOrder(index: number): number {
  return firstSlotOrder + index * ordersPerSlot;
}

const slotY = -0.85;
/** Scale and spacing for 1, 2, 3 and 4 parcels. */
const slotSizes = [
  { scale: 0.95, spacing: 0 },
  { scale: 0.8, spacing: 1.75 },
  { scale: 0.62, spacing: 1.36 },
  { scale: 0.5, spacing: 1.08 },
] as const;

export interface Slot {
  x: number;
  y: number;
  scale: number;
}

/** Where a sheet of lunch paper lies on the counter, in front of the bag. */
export function placeSlot(index: number, count: number): Slot {
  const { scale, spacing } = slotSizes[Math.min(count, maxParcels) - 1] ?? slotSizes[0];
  return { x: (index - (count - 1) / 2) * spacing, y: slotY, scale };
}

interface ScenePlacement {
  y: number;
  scale: number;
}

const editing: Record<SceneLayout, ScenePlacement> = {
  phone: { y: 0.6, scale: 0.75 },
  tablet: { y: 0.6, scale: 1 },
  desktop: { y: -1.1, scale: 1.1 },
};
const packing: Record<SceneLayout, ScenePlacement> = {
  phone: { y: -0.25, scale: 0.95 },
  tablet: { y: 0.6, scale: 0.9 },
  desktop: { y: -1, scale: 1.15 },
};

/** Pixels taken by the bill, and by the form next to it on wide screens. */
const billColumn = 480;
const formAndBillColumns = 864;
const wideScreen = 1280;

/** Keeps the scene in the middle of the space the page leaves free. */
export function placeScene(phase: CheckoutPhase, layout: SceneLayout, screenWidth: number, viewportWidth: number) {
  const { y, scale } = (phase === "editing" ? editing : packing)[layout];
  if (layout !== "desktop") return { x: 0, y, scale };
  const taken = phase === "editing" && screenWidth >= wideScreen ? formAndBillColumns : billColumn;
  const freeWidth = ((screenWidth - taken) / screenWidth) * viewportWidth;
  const fit = Math.min(scale, freeWidth / 4.4);
  return { x: -(taken / 2 / screenWidth) * viewportWidth, y: y * (fit / scale), scale: fit };
}
