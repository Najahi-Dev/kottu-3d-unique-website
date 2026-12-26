"use client";

import { useRef } from "react";
import type { Group } from "three";
import { menu } from "@/config/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useGSAP } from "@/lib/gsap";
import type { SceneBox } from "@/lib/sceneFit";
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
import { dishBox, KottuDish } from "./KottuDish";
import { SceneFrame } from "./SceneFrame";
import { Steam } from "./Steam";

const bladeRestY = 1.5;
const bladeHitY = 0.45;
const bladeRestTurn = 0.35;
const bladeOrder = 10;
/** Blades wait on the rim of the plate, clear of the giant word. */
const waitingPlace = { x: 1.55, y: -1.6 };
const gamePlace = { x: 0.8, y: 0 };
const plateBox: SceneBox = { width: 4.4, top: 1.5, bottom: -1.45 };
/** Leaves room for the ring that closes on the plate, so it never crosses the score. */
const gameBox: SceneBox = { ...plateBox, width: 5.3, bottom: -2.15 };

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
  const phase = useChopStore((state) => state.phase);
  const isGameOn = isChopping(phase);
  const isServed = phase === "result";
  const reducedMotion = useReducedMotion();
  const place = isGameOn ? gamePlace : waitingPlace;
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
    <SceneFrame section="chop" box={isServed ? dishBox : isGameOn ? gameBox : plateBox}>
      <group ref={plate}>
        {isServed ? (
          <DropIn>
            <KottuDish id={kottu} order={2} hitSource={onChop} />
          </DropIn>
        ) : (
          <>
            <HotPlate />
            <ChopFood kottu={kottu} />
          </>
        )}
        <FlyingBits colors={menu[kottu].colors} />
      </group>
      {isGameOn && !reducedMotion && <BeatRing />}
      <group visible={!isServed} position={[-place.x, place.y, 0]}>
        <group ref={leftBlade} position-y={bladeRestY} rotation-z={bladeRestTurn}>
          {blade}
        </group>
      </group>
      <group visible={!isServed} position={[place.x, place.y, 0]}>
        <group ref={rightBlade} position-y={bladeRestY} rotation-z={-bladeRestTurn} scale-x={-1}>
          {blade}
        </group>
      </group>
      <Steam y={isServed ? 2.3 : 1.4} />
    </SceneFrame>
  );
}
