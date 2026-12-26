"use client";

import { useRef } from "react";
import type { Group } from "three";
import { menu } from "@/config/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useGSAP } from "@/lib/gsap";
import { isChopping, onChop, onLeftChop, onRightChop, useChopStore } from "@/store/useChopStore";
import { useUiStore } from "@/store/useUiStore";
import { BeatRing } from "./BeatRing";
import { Blade } from "./Blade";
import { canvasTimeline } from "./canvasTimeline";
import { ChopFood } from "./ChopFood";
import { DropIn } from "./DropIn";
import { FlyingBits } from "./FlyingBits";
import { FoodItem } from "./FoodItem";
import { HotPlate } from "./HotPlate";
import { KottuDish } from "./KottuDish";
import { Steam } from "./Steam";
import { useSceneLayout } from "./useSceneLayout";

const bladeRestY = 1.5;
const bladeHitY = 0.45;
const bladeRestTurn = 0.35;
const bladeOrder = 10;
/** Leaves room around the plate for the ring on narrow screens. */
const phoneScale = 0.8;

/** Side is -1 for the left blade and 1 for the right one, which is its mirror image. */
function createStrike(blade: Group, side: -1 | 1) {
  const restTurn = -side * bladeRestTurn;
  return canvasTimeline({ paused: true })
    .fromTo(blade.position, { y: bladeRestY }, { y: bladeHitY, duration: 0.06, ease: "power2.in" }, 0)
    .fromTo(blade.rotation, { z: restTurn }, { z: side * 0.12, duration: 0.06, ease: "power2.in" }, 0)
    .to(blade.position, { y: bladeRestY, duration: 0.2, ease: "back.out(2)" }, 0.08)
    .to(blade.rotation, { z: restTurn, duration: 0.2, ease: "back.out(2)" }, 0.08);
}

function createJump(plate: Group) {
  return canvasTimeline({ paused: true })
    .fromTo(plate.position, { y: 0 }, { y: -0.12, duration: 0.04 }, 0.05)
    .fromTo(plate.rotation, { z: 0 }, { z: 0.04, duration: 0.04 }, 0.05)
    .to(plate.position, { y: 0.16, duration: 0.07, ease: "power2.out" })
    .to(plate.rotation, { z: -0.03, duration: 0.07 }, "<")
    .to(plate.position, { y: 0, duration: 0.16, ease: "back.out(3)" })
    .to(plate.rotation, { z: 0, duration: 0.16, ease: "back.out(3)" }, "<");
}

export function ChopScene() {
  const plate = useRef<Group>(null);
  const leftBlade = useRef<Group>(null);
  const rightBlade = useRef<Group>(null);
  const kottu = useUiStore((state) => state.kottu);
  const isGameOn = useChopStore((state) => isChopping(state.phase));
  const layout = useSceneLayout();
  const reducedMotion = useReducedMotion();
  const blade = (
    <FoodItem image="blade" width={1} order={bladeOrder} anchor="edge" fallback={<Blade order={bladeOrder} />} />
  );

  useGSAP(
    () => {
      if (reducedMotion || !plate.current || !leftBlade.current || !rightBlade.current) return;
      const jump = createJump(plate.current);
      const leftStrike = createStrike(leftBlade.current, -1);
      const rightStrike = createStrike(rightBlade.current, 1);
      const stops = [
        onLeftChop(() => leftStrike.restart()),
        onRightChop(() => rightStrike.restart()),
        onChop(() => jump.restart()),
      ];
      return () => stops.forEach((stop) => stop());
    },
    { dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <group position-y={-0.5} scale={layout === "phone" ? phoneScale : 1}>
      <group ref={plate}>
        <HotPlate />
        {isGameOn ? (
          <ChopFood kottu={kottu} />
        ) : (
          <DropIn>
            <KottuDish id={kottu} order={2} hitSource={onChop} />
          </DropIn>
        )}
        <FlyingBits colors={menu[kottu].colors} />
      </group>
      {isGameOn && !reducedMotion && <BeatRing />}
      <group ref={leftBlade} position={[-0.8, bladeRestY, 0.5]} rotation-z={bladeRestTurn}>
        {blade}
      </group>
      <group ref={rightBlade} position={[0.8, bladeRestY, 0.5]} rotation-z={-bladeRestTurn} scale-x={-1}>
        {blade}
      </group>
      <Steam y={1.9} />
    </group>
  );
}
