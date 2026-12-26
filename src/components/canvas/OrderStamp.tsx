"use client";

import { useEffect, useMemo, type Ref } from "react";
import { CanvasTexture, SRGBColorSpace, type Group } from "three";
import { sceneColors } from "@/config/site";
import { bagOrder } from "./packingLayout";

const pixels = 256;
const stampRadius = 0.52;

function drawStamp(text: string): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = pixels;
  canvas.height = pixels;
  const context = canvas.getContext("2d");
  if (context) {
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
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** The page shows the same number as text. */
export function OrderStamp({ text, stampRef }: { text: string; stampRef: Ref<Group> }) {
  const texture = useMemo(() => drawStamp(text), [text]);
  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <group ref={stampRef} visible={false}>
      <mesh renderOrder={bagOrder.stamp}>
        <circleGeometry args={[stampRadius, 48]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} depthTest={false} depthWrite={false} />
      </mesh>
    </group>
  );
}
