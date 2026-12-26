"use client";

import type { Ref } from "react";
import { FoodThumbnail } from "@/components/ui/FoodThumbnail";
import { Price } from "@/components/ui/Price";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { copy, menu, menuOrder, slipTone } from "@/config/site";
import { toneStyle } from "@/lib/toneStyle";
import { useChopStore } from "@/store/useChopStore";
import { selectCount, selectTotal, useOrderStore } from "@/store/useOrderStore";
import { BillHeader } from "./BillHeader";

/** The bill while the order can still be changed. */
export function OrderSlip({ headingRef }: { headingRef: Ref<HTMLHeadingElement> }) {
  const isEmpty = useOrderStore((state) => selectCount(state) === 0);
  const stamp = useChopStore((state) => state.stamp);
  const total = useOrderStore(selectTotal);

  return (
    <div className="slip w-full max-w-md bg-wall px-4 pb-6 pt-3 text-ink md:px-6 md:pb-9 md:pt-6" style={toneStyle(slipTone)}>
      <BillHeader rankId={isEmpty ? null : stamp} headingRef={headingRef} />
      <ul>
        {menuOrder.map((id) => (
          <li key={id} className="flex items-center gap-2.5 border-b border-dashed border-ink/50 py-1 md:py-2.5">
            <FoodThumbnail item={menu[id]} />
            <span className="min-w-0 flex-1 text-sm font-bold leading-tight md:text-base">
              {menu[id].name}
              <Price amount={menu[id].price} className="block font-medium" />
            </span>
            <QuantityStepper item={menu[id]} />
          </li>
        ))}
      </ul>
      <div role="status" className="flex min-h-11 items-center pt-2 md:min-h-14 md:pt-4">
        {isEmpty ? (
          <p>{copy.order.empty}</p>
        ) : (
          <p className="flex w-full items-baseline justify-between font-bold">
            {copy.order.total}
            <Price amount={total} className="font-display text-2xl leading-none md:text-3xl" />
          </p>
        )}
      </div>
    </div>
  );
}
