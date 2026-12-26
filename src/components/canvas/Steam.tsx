"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import type { ShaderMaterial } from "three";
import { useAmbience } from "@/hooks/useAmbience";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    float drift = (noise(vec2(vUv.y * 2.0 - uTime * 0.35, uTime * 0.1)) - 0.5) * 0.35 * vUv.y;
    vec2 p = vec2((vUv.x + drift) * 7.0, vUv.y * 2.2 - uTime * 0.55);
    float wisps = smoothstep(0.45, 0.95, noise(p) * 0.65 + noise(p * 2.1) * 0.35);
    float sides = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x);
    float ends = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
    gl_FragColor = vec4(1.0, 0.97, 0.92, wisps * sides * ends * 0.5);
  }
`;

const wrapSeconds = 600;

export function Steam({ y }: { y: number }) {
  const material = useRef<ShaderMaterial>(null);
  const [uniforms] = useState(() => ({ uTime: { value: 0 } }));
  const isVisible = useAmbience();

  useFrame((_, delta) => {
    const time = material.current?.uniforms.uTime;
    if (time) time.value = (time.value + Math.min(delta, 0.05)) % wrapSeconds;
  });

  if (!isVisible) return null;
  return (
    <mesh position-y={y} renderOrder={20}>
      <planeGeometry args={[2.6, 2.6]} />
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
