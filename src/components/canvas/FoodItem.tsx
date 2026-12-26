"use client";

import { useRef, type ReactNode, type Ref } from "react";
import type { Group } from "three";
import { useFoodImage } from "@/components/layout/FoodImagesProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useGSAP } from "@/lib/gsap";
import type { FoodImageId, HitSource } from "@/types";
import { canvasTimeline } from "./canvasTimeline";
import { ContactShadow } from "./ContactShadow";
import { FoodCutout, type CutoutAnchor } from "./FoodCutout";
import { PointerTilt } from "./PointerTilt";
import { useFoodPhoto } from "./useFoodPhoto";

interface FoodItemProps {
  image: FoodImageId;
  width: number;
  order: number;
  anchor?: CutoutAnchor;
  /** Shown when the photo is missing or broken. */
  fallback: ReactNode;
  /** Leave out for no shadow. */
  shadowWidth?: number;
  /** Makes the photo jump. Stand-in shapes handle their own hits. */
  hitSource?: HitSource;
  /** The group to move. The shadow stays on the ground at y = 0. */
  liftRef?: Ref<Group>;
}

/** Shows a photo cut-out, or its stand-in shape, with a shadow and mouse tilt. */
export function FoodItem({
  image,
  width,
  order,
  anchor,
  fallback,
  shadowWidth,
  hitSource,
  liftRef,
}: FoodItemProps) {
  const photo = useFoodPhoto(useFoodImage(image));
  const body = useRef<Group>(null);
  const reducedMotion = useReducedMotion();
  const canJump = Boolean(photo) && !reducedMotion;

  useGSAP(
    () => {
      if (!canJump || !hitSource || !body.current) return;
      const { position, scale } = body.current;
      const jump = canvasTimeline({ paused: true })
        .fromTo(position, { y: 0 }, { y: 0.35, duration: 0.09, ease: "power2.out" })
        .to(position, { y: 0, duration: 0.11, ease: "power2.in" })
        .fromTo(scale, { x: 1, y: 1 }, { x: 1.08, y: 0.86, duration: 0.05 })
        .to(scale, { x: 1, y: 1, duration: 0.2, ease: "back.out(3)" });
      return hitSource(() => jump.restart());
    },
    { dependencies: [canJump, hitSource], revertOnUpdate: true },
  );

  return (
    <group>
      {shadowWidth && <ContactShadow food={body} width={shadowWidth} order={order - 0.5} />}
      <group ref={liftRef}>
        <group ref={body}>
          <PointerTilt>
            {photo && <FoodCutout key={photo.texture.uuid} photo={photo} width={width} order={order} anchor={anchor} />}
            {photo === null && fallback}
          </PointerTilt>
        </group>
      </group>
    </group>
  );
}
