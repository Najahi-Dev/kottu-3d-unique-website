"use client";

import { useThree } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { buildLayers } from "@/config/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { buildDropDuration, buildDuration, buildScroll, landingTime } from "@/lib/buildTimeline";
import { useGSAP } from "@/lib/gsap";
import { isPresent } from "@/lib/isPresent";
import { partHeight } from "@/lib/partHeight";
import { canvasTimeline } from "./canvasTimeline";
import { FoodItem } from "./FoodItem";
import { FoodPart } from "./FoodPart";
import { HotPlate } from "./HotPlate";
import { Steam } from "./Steam";
import { useSceneLayout } from "./useSceneLayout";

/** World units the scene needs from side to side. */
const sceneWidth = 4.6;
/** On phones the controls fill the lower half, so the food moves up. */
const phoneLift = 0.8;
/** High enough to start above the top edge on every screen. */
const dropHeight = 8;
const layerWidth = 2.7;
/** Narrower than the food, so shadows stay on the stack. */
const shadowWidth = 2.1;

const restHeights = buildLayers.map((_, index) =>
  buildLayers.slice(0, index).reduce((sum, layer) => sum + partHeight(layer.part), 0),
);

export function BuildScene() {
  const lifts = useRef<(Group | null)[]>([]);
  const reducedMotion = useReducedMotion();
  const viewportWidth = useThree((state) => state.viewport.width);
  const lift = useSceneLayout() === "phone" ? phoneLift : 0;
  const scale = Math.min(1, viewportWidth / sceneWidth);

  useGSAP(
    () => {
      if (reducedMotion) return;
      const timeline = canvasTimeline({ scrollTrigger: { ...buildScroll, scrub: true } });
      lifts.current.filter(isPresent).forEach(({ position, scale }, index) => {
        const landing = landingTime(index);
        timeline
          .fromTo(position, { y: dropHeight }, { y: 0, duration: buildDropDuration, ease: "power2.in" }, index)
          .to(scale, { x: 1.14, y: 0.55, z: 1.14, duration: 0.1 }, landing)
          .to(scale, { x: 1, y: 1, z: 1, duration: 0.25, ease: "back.out(3)" }, landing + 0.1);
      });
      timeline.set({}, {}, buildDuration);
    },
    { dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <group position-y={lift - 0.6 * scale} scale={scale}>
      <HotPlate />
      {buildLayers.map((layer, index) => (
        <group key={layer.id} position-y={restHeights[index]}>
          <FoodItem
            image={layer.image}
            width={layerWidth}
            order={index + 2}
            shadowWidth={shadowWidth}
            fallback={<FoodPart part={layer.part} order={index + 2} />}
            liftRef={(node) => {
              lifts.current[index] = node;
            }}
          />
        </group>
      ))}
      <Steam y={2} />
    </group>
  );
}
