"use client";

import { invalidate, useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { DirectionalLight } from "three";
import { sceneColors } from "@/config/site";
import { useAmbience } from "@/hooks/useAmbience";
import { gsap } from "@/lib/gsap";
import { lamp } from "@/lib/lamp";

const restX = -3.5;
const swayWidth = 0.9;
/** Slightly under 1/30s, so a 60Hz screen draws every second tick. */
const ambientFrame = 1 / 31;

/** Warm bulb at the top left. While it sways it also keeps the steam drawing at about 30fps. */
export function LampLight() {
  const light = useRef<DirectionalLight>(null);
  const isSwaying = useAmbience();

  useEffect(() => {
    if (!isSwaying) return;
    let lastFrame = 0;
    const onTick = (seconds: number) => {
      if (document.hidden || seconds - lastFrame < ambientFrame) return;
      lastFrame = seconds;
      invalidate();
    };
    gsap.ticker.add(onTick);
    return () => gsap.ticker.remove(onTick);
  }, [isSwaying]);

  useFrame(() => {
    if (light.current) light.current.position.x = restX + lamp.sway * swayWidth;
  });

  return <directionalLight ref={light} position={[restX, 6, 5]} intensity={2.6} color={sceneColors.lamp} />;
}
