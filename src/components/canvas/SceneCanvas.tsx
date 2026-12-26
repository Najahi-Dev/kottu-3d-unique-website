"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { hasWebGL } from "@/lib/hasWebGL";
import { useUiStore } from "@/store/useUiStore";
import type { DeviceTier } from "@/types";
import { ActiveScene } from "./ActiveScene";
import { LampLight } from "./LampLight";
import { PhotoKeeper } from "./PhotoKeeper";
import { sceneCamera } from "./sceneCamera";

const maxPixelRatio: Record<DeviceTier, number> = { low: 1.5, high: 2 };

export function SceneCanvas() {
  const tier = useDeviceTier();
  const setCanvasStatus = useUiStore((state) => state.setCanvasStatus);
  const [isSupported] = useState(hasWebGL);

  useEffect(() => {
    if (!isSupported) setCanvasStatus("failed");
  }, [isSupported, setCanvasStatus]);

  if (!isSupported) return null;

  // Draws only when something asks for a frame. See canvasTimeline and LampLight.
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={[1, maxPixelRatio[tier]]}
      camera={{ position: [...sceneCamera.position], fov: sceneCamera.fov }}
      gl={{ alpha: true, antialias: true }}
      resize={{ scroll: false }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={1.3} />
      <LampLight />
      <PhotoKeeper />
      <ActiveScene />
    </Canvas>
  );
}
