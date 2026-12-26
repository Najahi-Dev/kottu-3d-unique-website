import type { CanvasTexture } from "three";
import { sceneColors } from "@/config/site";
import { addGrain, createTexture, type Sheet } from "./createTexture";

const size = 640;
const centre = size / 2;
const fullTurn = Math.PI * 2;

/** Years of scrapers going round the plate. */
function wornRings({ context, random }: Sheet): void {
  for (let index = 0; index < 340; index += 1) {
    const start = random() * fullTurn;
    const isLight = random() > 0.45;
    context.beginPath();
    context.arc(centre, centre, random() * centre * 0.9, start, start + 0.2 + random() * 1.2);
    context.lineWidth = 1 + random() * 3;
    context.strokeStyle = isLight ? `rgb(215 205 195 / ${0.02 + random() * 0.06})` : `rgb(0 0 0 / ${random() * 0.16})`;
    context.stroke();
  }
}

function spot({ context }: Sheet, x: number, y: number, radius: number, color: string, alpha: number): void {
  const glow = context.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, `rgb(${color} / ${alpha})`);
  glow.addColorStop(1, `rgb(${color} / 0)`);
  context.fillStyle = glow;
  context.fillRect(0, 0, size, size);
}

function scratches({ context, random }: Sheet): void {
  context.lineWidth = 1;
  for (let index = 0; index < 46; index += 1) {
    const x = size * (0.15 + random() * 0.7);
    const y = size * (0.15 + random() * 0.7);
    context.strokeStyle = `rgb(230 220 205 / ${0.08 + random() * 0.14})`;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + (random() - 0.5) * 90, y + (random() - 0.5) * 90);
    context.stroke();
  }
}

/** A raised edge that catches the lamp at the top left. */
function rim({ context }: Sheet): void {
  const ring = (radius: number, lineWidth: number, color: string, from = 0, to = fullTurn) => {
    context.beginPath();
    context.arc(centre, centre, radius, from, to);
    context.lineWidth = lineWidth;
    context.strokeStyle = color;
    context.stroke();
  };
  ring(centre - 11, 22, sceneColors.steelRim);
  ring(centre - 24, 5, "rgb(0 0 0 / 0.55)");
  ring(centre - 2, 3, "rgb(255 240 215 / 0.28)");
  ring(centre - 3, 5, "rgb(255 240 215 / 0.45)", Math.PI * 0.95, Math.PI * 1.6);
}

/** Dark worn steel, seen straight on. The counter squashes it into an oval. */
export function drawSteel(): CanvasTexture {
  return createTexture(size, size, (sheet) => {
    const { context, random } = sheet;
    context.beginPath();
    context.arc(centre, centre, centre, 0, fullTurn);
    context.clip();
    context.fillStyle = sceneColors.steel;
    context.fillRect(0, 0, size, size);
    for (let index = 0; index < 16; index += 1) {
      spot(sheet, random() * size, random() * size, 60 + random() * 120, "120 72 40", 0.2);
    }
    wornRings(sheet);
    scratches(sheet);
    spot(sheet, size * 0.3, size * 0.3, size * 0.42, "255 240 220", 0.3);
    spot(sheet, size * 0.74, size * 0.8, size * 0.3, "150 160 180", 0.13);
    rim(sheet);
    addGrain(sheet, 14);
  });
}
