import type { MenuItemId } from "@/types";

export interface OrderLine {
  id: MenuItemId;
  quantity: number;
}

export const maxParcels = 4;

/**
 * Picks the parcels to show. Every line gets one before any line gets a second,
 * so each line on the bill can be ticked off.
 */
export function pickParcels(lines: readonly OrderLine[]): { shown: MenuItemId[]; hiddenCount: number } {
  const total = lines.reduce((sum, line) => sum + line.quantity, 0);
  const mostOfOne = Math.max(0, ...lines.map((line) => line.quantity));
  const rounds = Array.from({ length: mostOfOne }, (_, round) =>
    lines.filter((line) => line.quantity > round).map((line) => line.id),
  );
  const shown = rounds.flat().slice(0, maxParcels);
  return { shown, hiddenCount: total - shown.length };
}

/** Four digits, made on the device. Nothing checks that it is unique: this is a demo. */
export function createOrderNumber(random: () => number = Math.random): string {
  return String(1000 + Math.floor(random() * 9000));
}
