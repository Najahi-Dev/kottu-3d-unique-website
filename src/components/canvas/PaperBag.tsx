"use client";

import type { ReactNode, Ref } from "react";
import { DoubleSide, type Group } from "three";
import { sceneColors } from "@/config/site";
import { bagHeight, bagOrder, bagWidth, foldHeight } from "./packingLayout";
import { PaperMaterial } from "./PaperMaterial";
import { PrintedMaterial } from "./PrintedMaterial";
import { SoftShadow } from "./SoftShadow";
import { drawBagFold, drawBagFront } from "./textures/paper";
import { useTexture } from "./textures/useTexture";

interface PaperBagProps {
  bagRef: Ref<Group>;
  /** Rotates from standing (0) to folded over the front (about pi). */
  foldRef: Ref<Group>;
  children?: ReactNode;
}

/** Parcels drop between the back and the front. Children are stuck on the front. */
export function PaperBag({ bagRef, foldRef, children }: PaperBagProps) {
  const front = useTexture(drawBagFront);
  const fold = useTexture(drawBagFold);
  return (
    <group ref={bagRef}>
      {/* The lamp is on the left, so the shadow leans right. */}
      <SoftShadow x={0.18} width={bagWidth * 1.6} height={0.55} order={bagOrder.shadow} />
      <mesh position-y={bagHeight / 2} renderOrder={bagOrder.back}>
        <planeGeometry args={[bagWidth, bagHeight]} />
        <PaperMaterial color={sceneColors.bagInside} />
      </mesh>
      <mesh position-y={bagHeight / 2} renderOrder={bagOrder.front}>
        <planeGeometry args={[bagWidth, bagHeight]} />
        <PrintedMaterial map={front} />
      </mesh>
      <group ref={foldRef} position-y={bagHeight}>
        <mesh position-y={foldHeight / 2} renderOrder={bagOrder.openFold}>
          <planeGeometry args={[bagWidth, foldHeight]} />
          <PrintedMaterial map={fold} side={DoubleSide} />
        </mesh>
      </group>
      {children}
    </group>
  );
}
