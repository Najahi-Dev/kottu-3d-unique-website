"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Vector3, type Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { onPerfectChop } from "@/store/useChopStore";
import { FoodPart } from "./FoodPart";

interface Flight {
  velocity: Vector3;
  isFlying: boolean;
}

const poolSize = 15;
const bitsPerHit = 5;
const gravity = 13;
const floor = -0.6;
const bitOrder = 12;
const poolIndexes = Array.from({ length: poolSize }, (_, index) => index);

function between(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/** A few crumbs per Perfect. The same objects are thrown again and again. */
export function FlyingBits({ colors }: { colors: readonly string[] }) {
  const groups = useRef<(Group | null)[]>([]);
  const flights = useRef<Flight[]>(poolIndexes.map(() => ({ velocity: new Vector3(), isFlying: false })));
  const next = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    return onPerfectChop(() => {
      for (let count = 0; count < bitsPerHit; count += 1) {
        const index = next.current;
        next.current = (index + 1) % poolSize;
        const group = groups.current[index];
        const flight = flights.current[index];
        if (!group || !flight) continue;
        group.position.set(between(-0.7, 0.7), between(0.1, 0.4), 0.4);
        group.visible = true;
        flight.velocity.set(between(-1.8, 1.8), between(3.4, 5), 0);
        flight.isFlying = true;
      }
      invalidate();
    });
  }, [invalidate, reducedMotion]);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    let isAnyFlying = false;
    flights.current.forEach((flight, index) => {
      const group = groups.current[index];
      if (!flight.isFlying || !group) return;
      flight.velocity.y -= gravity * step;
      group.position.addScaledVector(flight.velocity, step);
      group.rotation.z += flight.velocity.x * 3 * step;
      group.rotation.x += 6 * step;
      flight.isFlying = group.position.y > floor;
      group.visible = flight.isFlying;
      isAnyFlying ||= flight.isFlying;
    });
    if (isAnyFlying) invalidate();
  });

  return (
    <group>
      {poolIndexes.map((index) => (
        <group
          key={index}
          visible={false}
          ref={(node) => {
            groups.current[index] = node;
          }}
        >
          <FoodPart
            part={{ shape: "box", size: [0.17, 0.05, 0.12], color: colors[index % colors.length] ?? "" }}
            order={bitOrder}
          />
        </group>
      ))}
    </group>
  );
}
