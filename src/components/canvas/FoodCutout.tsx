"use client";

import { useState } from "react";
import { AddEquation, CustomBlending, DoubleSide, OneFactor, OneMinusSrcAlphaFactor, Vector4 } from "three";
import type { Photo } from "./photoCache";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec4 uArea;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(uMap, uArea.xy + vUv * uArea.zw);
  }
`;

/** How far the front edge of round food sits below its centre, seen from the camera. */
const frontEdge = 0.145;

export type CutoutAnchor = "base" | "centre" | "edge";

interface FoodCutoutProps {
  photo: Photo;
  /** Width of the visible food in world units. The height follows the photo. */
  width: number;
  /** Higher numbers are painted later, on top. */
  order: number;
  /** What sits at y = 0: the food's footprint, the photo's centre or its lower edge. */
  anchor?: CutoutAnchor;
}

/** A photo cut-out on a plane. Order alone decides what covers what, so it never flickers. */
export function FoodCutout({ photo, width, order, anchor = "base" }: FoodCutoutProps) {
  const { texture, area } = photo;
  const [uniforms] = useState(() => ({
    uMap: { value: texture },
    // Texture coordinates start at the bottom left.
    uArea: { value: new Vector4(area.left, 1 - area.top - area.height, area.width, area.height) },
  }));
  const { naturalWidth, naturalHeight } = texture.image;
  const height = (width * naturalHeight * area.height) / (naturalWidth * area.width);
  const centreY: Record<CutoutAnchor, number> = {
    base: height / 2 - width * frontEdge,
    centre: 0,
    edge: height / 2,
  };

  return (
    <mesh position-y={centreY[anchor]} renderOrder={order}>
      <planeGeometry args={[width, height]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        toneMapped={false}
        depthTest={false}
        depthWrite={false}
        side={DoubleSide}
        blending={CustomBlending}
        blendEquation={AddEquation}
        blendSrc={OneFactor}
        blendDst={OneMinusSrcAlphaFactor}
      />
    </mesh>
  );
}
