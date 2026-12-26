export interface PilePlacement {
  x: number;
  y: number;
  width: number;
}

/** How many piles there are and how wide each one is, from big pieces to fully chopped. */
const levels = [
  { count: 4, width: 1.75 },
  { count: 8, width: 1.35 },
  { count: 14, width: 1.08 },
  { count: 20, width: 0.9 },
  { count: 28, width: 0.78 },
] as const;

const spreadX = 1.2;
/** The plate is seen from above at an angle, so it is flatter than it is wide. */
const spreadY = 0.62;
const goldenAngle = 2.4;

export const lastChopLevel = 4;
export const pileCount = levels[lastChopLevel].count;

/** Where a pile lies at a level, or null when it has not been cut off yet. */
export function placePile(index: number, level: number): PilePlacement | null {
  const { count, width } = levels[level] ?? levels[0];
  if (index >= count) return null;
  const distance = Math.sqrt((index + 0.5) / count);
  const angle = index * goldenAngle + 0.6;
  return {
    x: Math.cos(angle) * distance * spreadX,
    y: Math.sin(angle) * distance * spreadY,
    width: width * (1 + Math.sin(index * 7) * 0.1),
  };
}

/** The pile a new one is cut from. */
export function parentPile(index: number): number {
  return index % levels[0].count;
}
