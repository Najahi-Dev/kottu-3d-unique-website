"use client";

import { RoundedBox } from "@react-three/drei";
import { partHeight } from "@/lib/partHeight";
import type { PartSpec } from "@/types";

interface FoodPartProps {
  part: PartSpec;
  order?: number;
}

/**
 * Draws one stand-in shape with its base at y = 0, so squashing keeps it grounded.
 * It shares the see-through pass with the photos, so both follow the same order.
 */
export function FoodPart({ part, order = 0 }: FoodPartProps) {
  return (
    <group position-y={partHeight(part) / 2}>
      <PartMesh part={part} order={order} />
    </group>
  );
}

function PartMesh({ part, order }: Required<FoodPartProps>) {
  const material = <meshStandardMaterial color={part.color} roughness={0.7} transparent />;
  switch (part.shape) {
    case "box":
      return (
        <RoundedBox args={part.size} radius={Math.min(...part.size) * 0.25} smoothness={2} renderOrder={order}>
          {material}
        </RoundedBox>
      );
    case "cylinder":
      return (
        <mesh renderOrder={order}>
          <cylinderGeometry args={[part.radius, part.radius, part.height, 40]} />
          {material}
        </mesh>
      );
    case "sphere":
      return (
        <mesh renderOrder={order}>
          <sphereGeometry args={[part.radius, 20, 14]} />
          {material}
        </mesh>
      );
  }
}
