import type { CanvasTexture } from "three";
import { brand, sceneColors } from "@/config/site";
import { bagHeight, bagWidth, foldHeight, gussetWidth, brandY } from "../packingLayout";
import { addGrain, createTexture, type Sheet } from "./createTexture";

const pixelsPerUnit = 340;
const toothCount = 12;
const toothHeight = 20;

type Point = readonly [number, number];

/** A fold line: a soft dark valley with a lit ridge beside it. */
function crease({ context }: Sheet, from: Point, to: Point, strength: number): void {
  const line = (offset: number, lineWidth: number, color: string) => {
    context.beginPath();
    context.moveTo(from[0] + offset, from[1] + offset);
    context.lineTo(to[0] + offset, to[1] + offset);
    context.lineWidth = lineWidth;
    context.strokeStyle = color;
    context.stroke();
  };
  [14, 8, 3].forEach((lineWidth) => line(0, lineWidth, `rgb(50 25 5 / ${strength * 0.3})`));
  line(-3, 2.5, `rgb(255 245 225 / ${strength})`);
}

function fibres({ context, width, height, random }: Sheet, count: number): void {
  context.lineWidth = 1;
  for (let index = 0; index < count; index += 1) {
    const x = random() * width;
    const y = random() * height;
    const length = 6 + random() * 16;
    const angle = random() * Math.PI;
    context.strokeStyle = random() > 0.5 ? "rgb(255 240 210 / 0.16)" : "rgb(70 35 5 / 0.14)";
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    context.stroke();
  }
}

/** The lamp hangs at the top left. */
function lightFromLamp({ context, width, height }: Sheet): void {
  const light = context.createLinearGradient(0, 0, width, height);
  light.addColorStop(0, "rgb(255 236 200 / 0.38)");
  light.addColorStop(0.45, "rgb(255 236 200 / 0)");
  light.addColorStop(1, "rgb(45 20 0 / 0.34)");
  context.fillStyle = light;
  context.fillRect(0, 0, width, height);
}

/** The side of the bag, folded in and turned away from the light. */
function sidePanel(sheet: Sheet): void {
  const { context, width, height } = sheet;
  const edge = width - gussetWidth * pixelsPerUnit;
  context.fillStyle = "rgb(55 25 0 / 0.32)";
  context.fillRect(edge, 0, width - edge, height);
  crease(sheet, [edge, 0], [edge, height], 0.45);
}

function printBrand({ context, width, height }: Sheet): void {
  const front = width - gussetWidth * pixelsPerUnit;
  const font = getComputedStyle(document.documentElement).getPropertyValue("--font-bungee") || "sans-serif";
  const size = 60;
  context.font = `${size}px ${font}`;
  const fitted = (size * front * 0.8) / context.measureText(brand.name).width;
  context.font = `${fitted}px ${font}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = sceneColors.bagPrint;
  context.fillText(brand.name, front / 2, height - brandY * pixelsPerUnit);
}

export function drawBagFront(): CanvasTexture {
  return createTexture(bagWidth * pixelsPerUnit, bagHeight * pixelsPerUnit, (sheet) => {
    const { context, width, height } = sheet;
    const front = width - gussetWidth * pixelsPerUnit;
    context.fillStyle = sceneColors.bagFront;
    context.fillRect(0, 0, width, height);
    printBrand(sheet);
    fibres(sheet, 420);
    sidePanel(sheet);
    crease(sheet, [0, height * 0.9], [front, height * 0.9], 0.3);
    crease(sheet, [front * 0.06, height * 0.55], [front * 0.42, height * 0.74], 0.13);
    crease(sheet, [front * 0.96, height * 0.38], [front * 0.62, height * 0.6], 0.13);
    crease(sheet, [front * 0.3, height * 0.02], [front * 0.36, height * 0.26], 0.13);
    crease(sheet, [front * 0.74, height * 0.72], [front * 0.86, height * 0.89], 0.13);
    lightFromLamp(sheet);
    addGrain(sheet, 26);
  });
}

/** The top strip with its zigzag cut. */
export function drawBagFold(): CanvasTexture {
  return createTexture(bagWidth * pixelsPerUnit, foldHeight * pixelsPerUnit, (sheet) => {
    const { context, width, height } = sheet;
    context.beginPath();
    context.moveTo(0, height);
    for (let step = 0; step <= toothCount * 2; step += 1) {
      context.lineTo((step / (toothCount * 2)) * width, step % 2 === 0 ? 0 : toothHeight);
    }
    context.lineTo(width, height);
    context.clip();
    context.fillStyle = sceneColors.bagFold;
    context.fillRect(0, 0, width, height);
    fibres(sheet, 120);
    crease(sheet, [0, height - 4], [width, height - 4], 0.35);
    crease(sheet, [width * 0.2, height * 0.3], [width * 0.34, height], 0.12);
    lightFromLamp(sheet);
    addGrain(sheet, 26);
  });
}

/** Nearly white: the material adds the colour, and the light shades each fold. */
export function drawLunchPaper(): CanvasTexture {
  return createTexture(256, 256, (sheet) => {
    const { context, width, height, random } = sheet;
    context.fillStyle = "#f4f4f4";
    context.fillRect(0, 0, width, height);
    const edgePoint = (): Point => (random() > 0.5 ? [random() * width, random() > 0.5 ? 0 : height] : [random() > 0.5 ? 0 : width, random() * height]);
    for (let index = 0; index < 5; index += 1) {
      crease(sheet, edgePoint(), [width * (0.2 + random() * 0.6), height * (0.2 + random() * 0.6)], 0.08);
    }
    fibres(sheet, 60);
    addGrain(sheet, 16);
  });
}
