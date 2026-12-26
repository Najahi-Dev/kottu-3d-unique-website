"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState, type RefObject } from "react";
import { MathUtils, Vector3, type Group, type Mesh, type ShaderMaterial } from "three";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float edge = 1.0 - smoothstep(0.1, 1.0, length(vUv - 0.5) * 2.0);
    gl_FragColor = vec4(0.0, 0.0, 0.0, edge * uStrength);
  }
`;

const fadeHeight = 3;
const flatness = 0.34;
const restStrength = 0.62;

interface ContactShadowProps {
  /** The moving food. Its height above this shadow sets size and darkness. */
  food: RefObject<Group | null>;
  width: number;
  order: number;
}

/** Wide and faint while the food is high, small and dark when it lands. */
export function ContactShadow({ food, width, order }: ContactShadowProps) {
  const mesh = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const [uniforms] = useState(() => ({ uStrength: { value: restStrength } }));
  const [points] = useState(() => ({ food: new Vector3(), ground: new Vector3() }));

  useFrame(() => {
    const strength = material.current?.uniforms.uStrength;
    if (!food.current || !mesh.current || !strength) return;
    const height = food.current.getWorldPosition(points.food).y - mesh.current.getWorldPosition(points.ground).y;
    const lift = MathUtils.clamp(height / fadeHeight, 0, 1);
    strength.value = restStrength * (1 - lift) ** 2;
    mesh.current.scale.setScalar(1 + lift * 0.7);
  });

  return (
    <mesh ref={mesh} renderOrder={order}>
      <planeGeometry args={[width, width * flatness]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        toneMapped={false}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}
