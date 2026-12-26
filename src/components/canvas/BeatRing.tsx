"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Mesh } from "three";
import { useFoodImage } from "@/components/layout/FoodImagesProvider";
import { chromeTone } from "@/config/site";
import { readBeatProgress } from "@/lib/chop/chopSession";

const plateRadius = 2.12;
const startScale = 1.5;
/** The photo shows the plate from higher up than the stand-in shape. */
const photoFlatness = 0.66;
const shapeFlatness = 0.3;

function RingMaterial({ opacity }: { opacity: number }) {
  return (
    <meshBasicMaterial color={chromeTone.ink} transparent opacity={opacity} depthTest={false} depthWrite={false} toneMapped={false} />
  );
}

/** Closes on the edge of the plate once per beat. */
export function BeatRing() {
  const ring = useRef<Mesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const flatness = useFoodImage("hotplate") ? photoFlatness : shapeFlatness;

  // Starts the drawing. After that every frame asks for the next one.
  useEffect(() => invalidate(), [invalidate]);

  useFrame(() => {
    if (!ring.current) return;
    const progress = readBeatProgress();
    ring.current.visible = progress !== null;
    ring.current.scale.setScalar(startScale - (startScale - 1) * (progress ?? 0));
    invalidate();
  });

  return (
    <group scale-y={flatness}>
      <mesh renderOrder={1}>
        <ringGeometry args={[plateRadius - 0.03, plateRadius + 0.03, 72]} />
        <RingMaterial opacity={0.55} />
      </mesh>
      <mesh ref={ring} renderOrder={9} visible={false}>
        <ringGeometry args={[plateRadius - 0.055, plateRadius + 0.055, 72]} />
        <RingMaterial opacity={1} />
      </mesh>
    </group>
  );
}
