"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useRef, type ReactNode } from "react";
import type { Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useGSAP } from "@/lib/gsap";
import { fitScene, type SceneBox } from "@/lib/sceneFit";
import { useSceneSpaceStore } from "@/store/useSceneSpaceStore";
import type { SectionId } from "@/types";
import { canvasTimeline } from "./canvasTimeline";
import { faceCamera } from "./sceneCamera";

interface SceneFrameProps {
  section: SectionId;
  box: SceneBox;
  /** Stops the scene from filling huge screens. 1 is the natural size. */
  maxScale?: number;
  /** For a section taller than the screen: keeps text from scrolling over the scene. */
  scrollsWithPage?: boolean;
  children: ReactNode;
}

/** Puts a scene in the room its section leaves free, under the word and clear of the controls. */
export function SceneFrame({ section, box, maxScale = 1.2, scrollsWithPage = false, children }: SceneFrameProps) {
  const space = useSceneSpaceStore((state) => state[section]);
  const { width, height } = useThree((state) => state.size);
  const unitsHigh = useThree((state) => state.viewport.height);
  const page = useRef<Group>(null);
  const group = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const isPlaced = useRef(false);
  const reducedMotion = useReducedMotion();

  const naturalScale = height / unitsHigh;
  const fit = space && fitScene(space, box, naturalScale * maxScale);
  const x = fit ? (fit.x - width / 2) / naturalScale : 0;
  const y = fit ? (height / 2 - fit.y) / naturalScale : 0;
  const scale = fit ? fit.pixelsPerUnit / naturalScale : 1;

  useGSAP(
    () => {
      if (!group.current) return;
      const duration = isPlaced.current && !reducedMotion ? 0.35 : 0;
      isPlaced.current = true;
      canvasTimeline()
        .to(group.current.position, { x, y, duration, ease: "power2.inOut" }, 0)
        .to(group.current.scale, { x: scale, y: scale, z: scale, duration, ease: "power2.inOut" }, 0);
    },
    { dependencies: [x, y, scale, reducedMotion] },
  );

  // Next to the text the scene can stay still. Above it, it has to move along.
  const mustScroll = scrollsWithPage && fit?.isBeside === false;
  useEffect(() => {
    const element = document.getElementById(section);
    if (!mustScroll || !element) return;
    const follow = () => {
      page.current?.position.setY(Math.max(0, -element.getBoundingClientRect().top) / naturalScale);
      invalidate();
    };
    const target = page.current;
    follow();
    window.addEventListener("scroll", follow, { passive: true });
    return () => {
      window.removeEventListener("scroll", follow);
      target?.position.setY(0);
    };
  }, [mustScroll, section, naturalScale, invalidate]);

  return (
    <group rotation-x={faceCamera}>
      <group ref={page}>
        <group ref={group}>{children}</group>
      </group>
    </group>
  );
}
