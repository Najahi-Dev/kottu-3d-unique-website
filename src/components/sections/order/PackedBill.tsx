"use client";

import { Price } from "@/components/ui/Price";
import { checkout, copy, menu, slipTone } from "@/config/site";
import { toneStyle } from "@/lib/toneStyle";
import { useCheckoutStore, type PlacedOrder } from "@/store/useCheckoutStore";
import { BillHeader } from "./BillHeader";

/** The same bill after ordering: fixed lines that get ticked off. */
export function PackedBill({ order }: { order: PlacedOrder }) {
  const packedIds = useCheckoutStore((state) => state.packedIds);
  const isPacked = useCheckoutStore((state) => state.phase === "packed");

  return (
    <div className="slip bill-moves w-full max-w-md bg-wall px-4 pb-5 pt-2 text-ink md:px-6 md:pb-9 md:pt-6" style={toneStyle(slipTone)}>
      <BillHeader rankId={order.rankId} />
      <ul>
        {order.lines.map(({ id, quantity }) => {
          const isTicked = isPacked || packedIds.includes(id);
          return (
            <li key={id} className="flex min-h-6.5 items-center gap-2 border-b border-dashed border-ink/50 md:min-h-11">
              <span className="grid size-5 md:size-6 shrink-0 place-items-center rounded-sm border-2 border-ink">
                {isTicked && (
                  <svg aria-hidden viewBox="0 0 24 24" className="landed size-4 md:size-5">
                    <path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" strokeWidth="4" />
                  </svg>
                )}
              </span>
              <span className="min-w-0 flex-1 font-bold">
                {quantity} x {menu[id].name}
                {isTicked && <span className="sr-only">, {checkout.linePacked}</span>}
              </span>
              <Price amount={menu[id].price * quantity} />
            </li>
          );
        })}
      </ul>
      <p className="flex items-baseline justify-between pt-1 font-bold md:pt-4">
        {copy.order.total}
        <Price amount={order.total} className="font-display text-2xl leading-none md:text-3xl" />
      </p>
    </div>
  );
}
