"use client";

import type { ReactNode, Ref } from "react";
import { Shape, type Group } from "three";
import { sceneColors } from "@/config/site";
import { bagHeight, bagOrder, bagWidth, foldHeight } from "./packingLayout";
import { PaperMaterial } from "./PaperMaterial";

const toothCount = 12;
const toothHeight = 0.06;
/** The darker side crease. */
const gussetWidth = 0.16;

/** A panel with its base at y = 0 and a zigzag top edge, like a real paper bag. */
function createPanel(width: number, height: number): Shape {
  const shape = new Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  for (let tooth = 0; tooth <= toothCount * 2; tooth += 1) {
    const x = width / 2 - (tooth / (toothCount * 2)) * width;
    shape.lineTo(x, height - (tooth % 2 === 0 ? 0 : toothHeight));
  }
  shape.closePath();
  return shape;
}

const panel = createPanel(bagWidth, bagHeight);
const fold = createPanel(bagWidth, foldHeight);

interface PaperBagProps {
  bagRef: Ref<Group>;
  /** Rotates from standing (0) to folded over the front (about pi). */
  foldRef: Ref<Group>;
  children?: ReactNode;
}

/** Parcels drop between the back and the front. Children are stuck on the front. */
export function PaperBag({ bagRef, foldRef, children }: PaperBagProps) {
  return (
    <group ref={bagRef}>
      <mesh scale={[1, 0.14, 1]} renderOrder={bagOrder.shadow}>
        <circleGeometry args={[bagWidth * 0.62, 40]} />
        <meshBasicMaterial color="black" transparent opacity={0.35} depthTest={false} depthWrite={false} />
      </mesh>
      <mesh renderOrder={bagOrder.back}>
        <shapeGeometry args={[panel]} />
        <PaperMaterial color={sceneColors.bagInside} />
      </mesh>
      <mesh position-y={bagHeight / 2} renderOrder={bagOrder.front}>
        <planeGeometry args={[bagWidth, bagHeight]} />
        <PaperMaterial color={sceneColors.bagFront} />
      </mesh>
      <mesh position={[bagWidth / 2 - gussetWidth / 2, bagHeight / 2, 0]} renderOrder={bagOrder.front}>
        <planeGeometry args={[gussetWidth, bagHeight]} />
        <PaperMaterial color={sceneColors.bagFold} />
      </mesh>
      <group ref={foldRef} position-y={bagHeight}>
        <mesh renderOrder={bagOrder.openFold}>
          <shapeGeometry args={[fold]} />
          <PaperMaterial color={sceneColors.bagFold} />
        </mesh>
      </group>
      {children}
    </group>
  );
}
