"use client";

import { sceneColors } from "@/config/site";
import { counterY } from "./packingLayout";
import { PaperMaterial } from "./PaperMaterial";

const radius = 2.15;
const flatness = 0.3;
const thickness = 0.1;

/** A round steel counter, drawn as two flat ovals so it never looks bent at the side of the screen. */
export function Counter() {
  return (
    <group position-y={counterY}>
      <mesh position-y={-thickness} scale={[1, flatness, 1]}>
        <circleGeometry args={[radius, 64]} />
        <PaperMaterial color={sceneColors.plate} />
      </mesh>
      <mesh scale={[1, flatness, 1]} renderOrder={0.5}>
        <circleGeometry args={[radius, 64]} />
        <PaperMaterial color={sceneColors.plateRim} />
      </mesh>
    </group>
  );
}
