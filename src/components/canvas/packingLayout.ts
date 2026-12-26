import { maxParcels } from "@/lib/order/parcels";
import type { SceneBox } from "@/lib/sceneFit";

export const bagWidth = 1.5;
export const bagHeight = 1.5;
/** The side of the bag that is turned away from the lamp. */
export const gussetWidth = 0.18;
/** Above the stamp, and below the top when it is folded over. */
export const brandY = 0.99;
export const stampPlace = { x: -gussetWidth / 2, y: 0.45 };
export const foldHeight = 0.36;
export const bagBaseY = -0.35;
export const counterY = -0.62;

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

/** Bag and counter, with the parcels in front. */
export const packingBox: SceneBox = { width: 4.4, top: bagBaseY + bagHeight + foldHeight, bottom: -1.4 };
