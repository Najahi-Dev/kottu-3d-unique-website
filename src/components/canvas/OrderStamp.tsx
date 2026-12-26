"use client";

import { useCallback, type Ref } from "react";
import type { CanvasTexture, Group } from "three";
import { sceneColors } from "@/config/site";
import { bagOrder } from "./packingLayout";
import { PrintedMaterial } from "./PrintedMaterial";
import { createTexture } from "./textures/createTexture";
import { useTexture } from "./textures/useTexture";

const pixels = 256;
const stampRadius = 0.42;

function drawStamp(text: string): CanvasTexture {
  return createTexture(pixels, pixels, ({ context }) => {
    const centre = pixels / 2;
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-bungee") || "sans-serif";
    context.fillStyle = sceneColors.stampPaper;
    context.strokeStyle = sceneColors.stampInk;
    context.beginPath();
    context.arc(centre, centre, centre - 2, 0, Math.PI * 2);
    context.fill();
    [centre - 14, centre - 28].forEach((radius, ring) => {
      context.lineWidth = ring === 0 ? 9 : 3;
      context.beginPath();
      context.arc(centre, centre, radius, 0, Math.PI * 2);
      context.stroke();
    });
    context.fillStyle = sceneColors.stampInk;
    context.font = `62px ${font}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, centre, centre + 4);
  });
}

/** The page shows the same number as text. */
export function OrderStamp({ text, stampRef }: { text: string; stampRef: Ref<Group> }) {
  const texture = useTexture(useCallback(() => drawStamp(text), [text]));

  return (
    <group ref={stampRef} visible={false}>
      <mesh renderOrder={bagOrder.stamp}>
        <circleGeometry args={[stampRadius, 48]} />
        <PrintedMaterial map={texture} />
      </mesh>
    </group>
  );
}
