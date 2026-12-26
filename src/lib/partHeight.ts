import type { PartSpec } from "@/types";

export function partHeight(part: PartSpec): number {
  switch (part.shape) {
    case "box":
      return part.size[1];
    case "cylinder":
      return part.height;
    case "sphere":
      return part.radius * 2;
  }
}
