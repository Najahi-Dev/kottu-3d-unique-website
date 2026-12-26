"use client";

import { Price } from "@/components/ui/Price";
import { copy } from "@/config/site";
import { useThump } from "@/hooks/useThump";
import { isChopping, useChopStore } from "@/store/useChopStore";
import { useUiStore } from "@/store/useUiStore";
import { onItemAdded, selectCount, selectTotal, useOrderStore } from "@/store/useOrderStore";

/**
 * Sits near the thumb on phones and inside the top bar on wider screens.
 * On phones it steps aside during the chop game, where taps could hit it by mistake,
 * and in the Order section, where the slip shows the same total.
 */
export function OrderLink() {
  const count = useOrderStore(selectCount);
  const total = useOrderStore(selectTotal);
  const isOnOrder = useUiStore((state) => state.activeSection === "order");
  const isGameOn = useChopStore((state) => isChopping(state.phase));
  const ref = useThump<HTMLAnchorElement>(onItemAdded);

  return (
    <a
      ref={ref}
      href="#order"
      className={`thumb-bar fixed inset-x-4 flex min-h-13 items-center justify-between gap-4 rounded-md border-2 border-ink bg-wall px-4 font-bold md:static md:min-h-11 ${isOnOrder || isGameOn ? "max-md:invisible" : ""}`}
    >
      <span className="flex items-center gap-2">
        {copy.orderButton}
        <span className="min-w-7 rounded-sm bg-ink px-1.5 text-center tabular-nums text-wall">{count}</span>
      </span>
      <Price amount={total} />
    </a>
  );
}
