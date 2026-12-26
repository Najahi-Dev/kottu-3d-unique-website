"use client";

import { PrintedMaterial } from "./PrintedMaterial";
import { createTexture } from "./textures/createTexture";
import { useTexture } from "./textures/useTexture";

const size = 64;

function drawShadow() {
  return createTexture(size, size, ({ context }) => {
    const centre = size / 2;
    const shade = context.createRadialGradient(centre, centre, 0, centre, centre, centre);
    shade.addColorStop(0, "rgb(0 0 0 / 0.75)");
    shade.addColorStop(0.55, "rgb(0 0 0 / 0.45)");
    shade.addColorStop(1, "rgb(0 0 0 / 0)");
    context.fillStyle = shade;
    context.fillRect(0, 0, size, size);
  });
}

interface SoftShadowProps {
  /** Lets a timeline find it. */
  name?: string;
  x?: number;
  y?: number;
  width: number;
  height: number;
  order: number;
}

/** A blurred shadow lying on the counter. */
export function SoftShadow({ name, x = 0, y = 0, width, height, order }: SoftShadowProps) {
  const texture = useTexture(drawShadow);
  return (
    <mesh name={name} position={[x, y, 0]} renderOrder={order}>
      <planeGeometry args={[width, height]} />
      <PrintedMaterial map={texture} />
    </mesh>
  );
}
