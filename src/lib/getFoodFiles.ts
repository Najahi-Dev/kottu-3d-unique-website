import "server-only";
import { foodImages, maxImageKilobytes } from "@/config/site";
import type { FoodImageId } from "@/types";
import { publicFileKilobytes } from "./publicFile";

let hasWarned = false;

function isFoodImageId(value: string): value is FoodImageId {
  return value in foodImages;
}

/** Lists the photos that exist, so the browser never requests a missing one. */
export function getFoodFiles(): FoodImageId[] {
  const files = Object.keys(foodImages)
    .filter(isFoodImageId)
    .map((id) => ({ id, kilobytes: publicFileKilobytes(foodImages[id].src) }));
  const missing = files.filter(({ kilobytes }) => kilobytes === null);
  const heavy = files.filter(({ kilobytes }) => kilobytes !== null && kilobytes > maxImageKilobytes);

  if (process.env.NODE_ENV === "development" && !hasWarned) {
    hasWarned = true;
    if (missing.length > 0) {
      console.warn(`Missing in public/food, showing shapes instead: ${missing.map(({ id }) => id).join(", ")}`);
    }
    if (heavy.length > 0) {
      const list = heavy.map(({ id, kilobytes }) => `${id} (${Math.round(kilobytes ?? 0)} KB)`).join(", ");
      console.warn(`Food images over ${maxImageKilobytes} KB: ${list}`);
    }
  }

  return files.filter(({ kilobytes }) => kilobytes !== null).map(({ id }) => id);
}
