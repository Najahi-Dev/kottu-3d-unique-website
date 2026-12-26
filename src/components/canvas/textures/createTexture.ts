import { CanvasTexture, SRGBColorSpace } from "three";

export interface Sheet {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** The same numbers every time, so a texture never changes between visits. */
  random: () => number;
}

function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Draws a texture in code. Whoever creates it disposes it. */
export function createTexture(width: number, height: number, paint: (sheet: Sheet) => void): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) paint({ context, width, height, random: createRandom(20260) });
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Makes every pixel a little lighter or darker. Leaves empty areas empty. */
export function addGrain({ context, width, height, random }: Sheet, strength: number): void {
  const image = context.getImageData(0, 0, width, height);
  const { data } = image;
  for (let index = 0; index < data.length; index += 4) {
    const change = (random() - 0.5) * strength;
    for (let channel = index; channel < index + 3; channel += 1) data[channel] = (data[channel] ?? 0) + change;
  }
  context.putImageData(image, 0, 0);
}
