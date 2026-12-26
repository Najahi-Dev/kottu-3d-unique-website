"use client";

import dynamic from "next/dynamic";
import { sceneColors } from "@/config/site";
import { useUiStore } from "@/store/useUiStore";
import { CanvasBoundary } from "./CanvasBoundary";

const SceneCanvas = dynamic(() => import("./SceneCanvas").then((module) => module.SceneCanvas), { ssr: false });

/** The single 3D layer. It never receives clicks. */
export function CanvasRoot() {
  const hasFailed = useUiStore((state) => state.canvasStatus === "failed");
  const setCanvasStatus = useUiStore((state) => state.setCanvasStatus);

  return (
    <div aria-hidden data-shake className="pointer-events-none fixed inset-x-0 top-0 z-20 h-svh">
      {hasFailed ? (
        <div
          className="plate-fallback"
          style={{ "--plate": sceneColors.plate, "--plate-rim": sceneColors.plateRim }}
        />
      ) : (
        <CanvasBoundary onError={() => setCanvasStatus("failed")}>
          <SceneCanvas />
        </CanvasBoundary>
      )}
    </div>
  );
}
