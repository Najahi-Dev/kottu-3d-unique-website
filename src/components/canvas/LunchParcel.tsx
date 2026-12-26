"use client";

import type { Ref } from "react";
import type { Group } from "three";
import { sceneColors } from "@/config/site";
import type { MenuItemId } from "@/types";
import { KottuHeap } from "./KottuHeap";
import { PaperMaterial } from "./PaperMaterial";

/** Names the packing timeline uses to find the moving parts. */
export const parcelParts = {
  sheet: "sheet",
  food: "food",
  parcel: "parcel",
  left: "left",
  right: "right",
  top: "top",
  bottom: "bottom",
} as const;

const sheetWidth = 1.15;
const sheetHeight = 1;
const sideFlap = 0.6;
const endFlap = 0.42;
/** Leans the sheet back to match the angle of the food photos. */
const sheetLean = -0.95;
/** Shows the top of the closed parcel. */
const parcelTurn = 0.6;

interface FlapProps {
  name: string;
  position: [number, number, number];
  offset: [number, number, number];
  size: [number, number];
  order: number;
}

/** Turns around the edge of the sheet it is attached to. */
function Flap({ name, position, offset, size, order }: FlapProps) {
  return (
    <group name={name} position={position}>
      <mesh position={offset} renderOrder={order}>
        <planeGeometry args={size} />
        <PaperMaterial color={sceneColors.lunchPaper} />
      </mesh>
    </group>
  );
}

interface LunchParcelProps {
  kottu: MenuItemId;
  order: number;
  position: [number, number, number];
  scale: number;
  slotRef: Ref<Group>;
}

/** An open sheet with food on it, and the closed parcel it turns into. */
export function LunchParcel({ kottu, order, position, scale, slotRef }: LunchParcelProps) {
  return (
    <group ref={slotRef} position={position} scale={scale} visible={false}>
      <group name={parcelParts.sheet} rotation-x={sheetLean}>
        <mesh renderOrder={order}>
          <planeGeometry args={[sheetWidth, sheetHeight]} />
          <PaperMaterial color={sceneColors.lunchPaper} />
        </mesh>
        <Flap
          name={parcelParts.left}
          position={[-sheetWidth / 2, 0, 0]}
          offset={[-sideFlap / 2, 0, 0]}
          size={[sideFlap, sheetHeight]}
          order={order + 2}
        />
        <Flap
          name={parcelParts.right}
          position={[sheetWidth / 2, 0, 0]}
          offset={[sideFlap / 2, 0, 0]}
          size={[sideFlap, sheetHeight]}
          order={order + 2}
        />
        <Flap
          name={parcelParts.top}
          position={[0, sheetHeight / 2, 0]}
          offset={[0, endFlap / 2, 0]}
          size={[sheetWidth, endFlap]}
          order={order + 3}
        />
        <Flap
          name={parcelParts.bottom}
          position={[0, -sheetHeight / 2, 0]}
          offset={[0, -endFlap / 2, 0]}
          size={[sheetWidth, endFlap]}
          order={order + 3}
        />
      </group>
      <group name={parcelParts.food}>
        <KottuHeap kottu={kottu} order={order + 1} />
      </group>
      <group name={parcelParts.parcel} visible={false}>
        <group position-y={0.2} rotation-x={parcelTurn}>
          <mesh renderOrder={order + 4}>
            <boxGeometry args={[1.1, 0.5, 0.75]} />
            <PaperMaterial color={sceneColors.lunchPaper} isSolid />
          </mesh>
          <mesh renderOrder={order + 5}>
            <boxGeometry args={[0.12, 0.52, 0.77]} />
            <PaperMaterial color={sceneColors.parcelBand} isSolid />
          </mesh>
        </group>
      </group>
    </group>
  );
}
