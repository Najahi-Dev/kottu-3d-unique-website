/** A part of an image, in fractions of its width and height from the top left. */
export interface ImageArea {
  left: number;
  top: number;
  width: number;
  height: number;
}

const sampleSize = 160;
const minAlpha = 12;

/** Finds the food inside its transparent margins, so padding never makes it float. */
export function findVisibleArea(image: HTMLImageElement): ImageArea {
  const whole: ImageArea = { left: 0, top: 0, width: 1, height: 1 };
  const canvas = document.createElement("canvas");
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return whole;

  context.drawImage(image, 0, 0, sampleSize, sampleSize);
  const { data } = context.getImageData(0, 0, sampleSize, sampleSize);
  let left = sampleSize;
  let top = sampleSize;
  let right = -1;
  let bottom = -1;
  for (let index = 0; index < sampleSize * sampleSize; index += 1) {
    if ((data[index * 4 + 3] ?? 0) < minAlpha) continue;
    const x = index % sampleSize;
    const y = Math.floor(index / sampleSize);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  if (right < 0) return whole;

  return {
    left: left / sampleSize,
    top: top / sampleSize,
    width: (right - left + 1) / sampleSize,
    height: (bottom - top + 1) / sampleSize,
  };
}
