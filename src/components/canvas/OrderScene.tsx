"use client";

import { invalidate } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { useGSAP } from "@/lib/gsap";
import { isPresent } from "@/lib/isPresent";
import { pickParcels } from "@/lib/order/parcels";
import { useCheckoutStore } from "@/store/useCheckoutStore";
import { Counter } from "./Counter";
import { LunchParcel } from "./LunchParcel";
import { OrderStamp } from "./OrderStamp";
import { bagBaseY, bagOrder, packingBox, placeSlot, slotOrder, stampPlace } from "./packingLayout";
import { createPackingTimeline, foldClosed, paintAt, stampTurn } from "./packingTimeline";
import { PaperBag } from "./PaperBag";
import { SceneFrame } from "./SceneFrame";
import { drawLunchPaper } from "./textures/paper";
import { useTexture } from "./textures/useTexture";

/** An open bag waits while the form is filled in, then the order is packed into it. */
export function OrderScene() {
  const phase = useCheckoutStore((state) => state.phase);
  const order = useCheckoutStore((state) => state.order);
  const bag = useRef<Group>(null);
  const fold = useRef<Group>(null);
  const stamp = useRef<Group>(null);
  const slots = useRef<(Group | null)[]>([]);
  const paper = useTexture(drawLunchPaper);
  const { shown } = pickParcels(order?.lines ?? []);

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
    <SceneFrame section="order" box={packingBox} scrollsWithPage>
      <Counter />
      <group position-y={bagBaseY}>
        <PaperBag bagRef={bag} foldRef={fold}>
          <group position={[stampPlace.x, stampPlace.y, 0]}>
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
              paper={paper}
              order={slotOrder(index)}
              position={[x, y, 0]}
              scale={scale}
              slotRef={(node) => {
                slots.current[index] = node;
              }}
            />
          );
        })}
    </SceneFrame>
  );
}
