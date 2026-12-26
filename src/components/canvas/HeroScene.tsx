"use client";

import { useRef, useState } from "react";
import type { Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { playLanding } from "@/lib/audio/sounds";
import { useGSAP } from "@/lib/gsap";
import { onItemAdded } from "@/store/useOrderStore";
import { useUiStore } from "@/store/useUiStore";
import { canvasTimeline } from "./canvasTimeline";
import { HotPlate } from "./HotPlate";
import { dishBox, KottuDish } from "./KottuDish";
import { SceneFrame } from "./SceneFrame";
import { Steam } from "./Steam";

export function HeroScene() {
  const selected = useUiStore((state) => state.kottu);
  const [served, setServed] = useState(selected);
  const plate = useRef<Group>(null);
  const dish = useRef<Group>(null);
  const reducedMotion = useReducedMotion();
  const isLeaving = selected !== served;
  /** Set by a swap, so returning to the section makes no sound. */
  const isNewDish = useRef(false);

  // The old dish is knocked off the plate, then the new one drops in.
  useGSAP(
    () => {
      if (reducedMotion && isLeaving) {
        playLanding();
        setServed(selected);
      }
      if (reducedMotion || !dish.current || !plate.current) return;
      const { position, scale } = dish.current;
      if (isLeaving) {
        isNewDish.current = true;
        const exitX = useUiStore.getState().kottuDirection * -7;
        canvasTimeline({ onComplete: () => setServed(selected) }).to(position, {
          x: exitX,
          duration: 0.16,
          ease: "power2.in",
        });
        return;
      }
      const drop = canvasTimeline()
        .fromTo(position, { x: 0, y: 4.5 }, { x: 0, y: 0, duration: 0.26, ease: "power2.in" })
        .fromTo(scale, { x: 1, y: 1, z: 1 }, { x: 1.14, y: 0.74, z: 1.14, duration: 0.06 })
        .to(scale, { x: 1, y: 1, z: 1, duration: 0.26, ease: "back.out(3)" })
        .fromTo(plate.current.position, { y: 0 }, { y: -0.12, duration: 0.05 }, 0.26)
        .to(plate.current.position, { y: 0, duration: 0.2, ease: "back.out(3)" }, 0.31);
      if (isNewDish.current) drop.call(playLanding, [], 0.26);
      isNewDish.current = false;
    },
    { dependencies: [selected, served, reducedMotion] },
  );

  return (
    <SceneFrame section="hero" box={dishBox}>
      <group ref={plate}>
        <HotPlate />
        <KottuDish id={reducedMotion ? selected : served} order={2} hitSource={onItemAdded} liftRef={dish} />
      </group>
      <Steam y={1.9} />
    </SceneFrame>
  );
}
