"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { QuietButton } from "@/components/ui/QuietButton";
import { checkout } from "@/config/site";
import { pickParcels } from "@/lib/order/parcels";
import { skipPacking, useCheckoutStore, type PlacedOrder } from "@/store/useCheckoutStore";
import { useUiStore } from "@/store/useUiStore";
import { sceneBlock } from "../useSceneSpace";
import { PackedBill } from "./PackedBill";

/** Replaces the form. Focus follows, so keyboard and screen reader users land on the news. */
export function PackingPanel({ order }: { order: PlacedOrder }) {
  const isPacked = useCheckoutStore((state) => state.phase === "packed");
  const startNewOrder = useCheckoutStore((state) => state.startNewOrder);
  const heading = useRef<HTMLHeadingElement>(null);
  const { hiddenCount } = pickParcels(order.lines);

  useEffect(() => {
    // Someone who scrolled away should not be pulled back.
    if (useUiStore.getState().activeSection === "order") heading.current?.focus({ preventScroll: true });
  }, [isPacked]);

  return (
    // A double click on the order button must not select the bill.
    <div {...sceneBlock} className={`flex w-full max-w-md flex-col gap-2 md:gap-3 ${isPacked ? "" : "select-none"}`}>
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h3 ref={heading} tabIndex={-1} className="font-display text-2xl leading-tight outline-none md:text-4xl">
            {isPacked ? checkout.packed : checkout.packing}
          </h3>
          {isPacked && (
            <p className="shrink-0">
              {checkout.orderNumber} <span className="font-display text-xl md:text-2xl">{order.number}</span>
            </p>
          )}
        </div>
        {isPacked ? (
          <p className="text-sm md:text-base">{checkout.packedLines[order.method]}</p>
        ) : (
          hiddenCount > 0 && <p className="font-display text-xl leading-none">{checkout.moreParcels(hiddenCount)}</p>
        )}
      </div>
      <PackedBill order={order} />
      <div key={String(isPacked)} className="result-panel flex flex-col gap-2">
        {isPacked ? (
          <>
            <Button onClick={startNewOrder}>{checkout.newOrder}</Button>
            <p className="text-center text-sm">{checkout.demoNote}</p>
          </>
        ) : (
          <QuietButton onClick={skipPacking}>{checkout.skip}</QuietButton>
        )}
      </div>
    </div>
  );
}
