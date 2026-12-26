"use client";

import { invalidate, useThree } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useGSAP } from "@/lib/gsap";
import { isPresent } from "@/lib/isPresent";
import { pickParcels } from "@/lib/order/parcels";
import { useCheckoutStore } from "@/store/useCheckoutStore";
import { canvasTimeline } from "./canvasTimeline";
import { Counter } from "./Counter";
import { LunchParcel } from "./LunchParcel";
import { OrderStamp } from "./OrderStamp";
import { bagBaseY, bagHeight, bagOrder, placeScene, placeSlot, slotOrder } from "./packingLayout";
import { createPackingTimeline, foldClosed, paintAt, stampTurn } from "./packingTimeline";
import { PaperBag } from "./PaperBag";
import { faceCamera } from "./sceneCamera";
import { useSceneLayout } from "./useSceneLayout";

/** An open bag waits while the form is filled in, then the order is packed into it. */
export function OrderScene() {
  const phase = useCheckoutStore((state) => state.phase);
  const order = useCheckoutStore((state) => state.order);
  const root = useRef<Group>(null);
  const bag = useRef<Group>(null);
  const fold = useRef<Group>(null);
  const stamp = useRef<Group>(null);
  const slots = useRef<(Group | null)[]>([]);
  const layout = useSceneLayout();
  const screenWidth = useThree((state) => state.size.width);
  const viewportWidth = useThree((state) => state.viewport.width);
  const reducedMotion = useReducedMotion();
  const { shown } = pickParcels(order?.lines ?? []);
  const place = placeScene(phase, layout, screenWidth, viewportWidth);
  const isFirstPlace = useRef(true);

  useGSAP(
    () => {
      if (!root.current) return;
      const duration = isFirstPlace.current || reducedMotion ? 0 : 0.35;
      isFirstPlace.current = false;
      canvasTimeline()
        .to(root.current.position, { x: place.x, y: place.y, duration, ease: "power2.inOut" }, 0)
        .to(root.current.scale, { x: place.scale, y: place.scale, z: place.scale, duration, ease: "power2.inOut" }, 0);
    },
    { dependencies: [place.x, place.y, place.scale, reducedMotion] },
  );

  useGSAP(
    () => {
      if (!bag.current || !fold.current || !stamp.current) return;
      const isPacked = phase === "packed";
      fold.current.rotation.x = isPacked ? foldClosed : 0;
      paintAt(fold.current, isPacked ? bagOrder.closedFold : bagOrder.openFold);
      stamp.current.rotation.z = stampTurn;
      stamp.current.visible = isPacked;
      invalidate();
      if (phase !== "packing") return;

      const { tickLine, finishPacking } = useCheckoutStore.getState();
      createPackingTimeline({
        slots: slots.current.filter(isPresent),
        bag: bag.current,
        fold: fold.current,
        stamp: stamp.current,
        // A line is done when the last of its parcels is in the bag.
        onPacked: (index) => {
          const id = shown[index];
          if (id && !shown.includes(id, index + 1)) tickLine(id);
        },
        onDone: finishPacking,
      });
      // Scrolling away removes this scene, and the order must not stay half packed.
      return finishPacking;
    },
    { dependencies: [phase], revertOnUpdate: true },
  );

  return (
    <group ref={root} rotation-x={faceCamera}>
      <Counter />
      <group position-y={bagBaseY}>
        <PaperBag bagRef={bag} foldRef={fold}>
          <group position-y={bagHeight * 0.42}>
            <OrderStamp text={order?.number ?? ""} stampRef={stamp} />
          </group>
        </PaperBag>
      </group>
      {phase === "packing" &&
        shown.map((kottu, index) => {
          const { x, y, scale } = placeSlot(index, shown.length);
          return (
            <LunchParcel
              key={index}
              kottu={kottu}
              order={slotOrder(index)}
              position={[x, y, 0]}
              scale={scale}
              slotRef={(node) => {
                slots.current[index] = node;
              }}
            />
          );
        })}
    </group>
  );
}
