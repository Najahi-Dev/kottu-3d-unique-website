"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type ReactNode } from "react";
import { MathUtils, type Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const maxTilt = MathUtils.degToRad(4);
const followSpeed = 7;
const settled = 0.0005;

/** Leans its content towards the mouse. Touch screens and reduced motion stay still. */
export function PointerTilt({ children }: { children: ReactNode }) {
  const group = useRef<Group>(null);
  const target = useRef({ x: 0, y: 0 });
  const invalidate = useThree((state) => state.invalidate);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.current.x = (event.clientY / window.innerHeight - 0.5) * 2 * maxTilt;
      target.current.y = (event.clientX / window.innerWidth - 0.5) * 2 * maxTilt;
      invalidate();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      target.current = { x: 0, y: 0 };
      invalidate();
    };
  }, [invalidate, reducedMotion]);

  useFrame((_, delta) => {
    if (!group.current) return;
    const { rotation } = group.current;
    const { x, y } = target.current;
    // The first frame after a pause reports a long delta, so cap it.
    const step = Math.min(delta, 0.05);
    rotation.x = MathUtils.damp(rotation.x, x, followSpeed, step);
    rotation.y = MathUtils.damp(rotation.y, y, followSpeed, step);
    if (Math.abs(rotation.x - x) + Math.abs(rotation.y - y) > settled) invalidate();
  });

  return <group ref={group}>{children}</group>;
}
