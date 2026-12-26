"use client";

import { copy, maxQuantityPerItem } from "@/config/site";
import { useOrderStore } from "@/store/useOrderStore";
import type { MenuItem } from "@/types";

const stepClass =
  "press grid size-11 cursor-pointer touch-manipulation place-items-center rounded-md bg-ink text-2xl font-bold leading-none text-wall aria-disabled:cursor-default aria-disabled:opacity-30";

export function QuantityStepper({ item }: { item: MenuItem }) {
  const quantity = useOrderStore((state) => state.quantities[item.id]);
  const addItem = useOrderStore((state) => state.addItem);
  const removeItem = useOrderStore((state) => state.removeItem);

  // aria-disabled keeps keyboard focus in place when a limit is reached.
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        className={stepClass}
        aria-label={copy.removeOne(item.name)}
        aria-disabled={quantity === 0}
        onClick={() => removeItem(item.id)}
      >
        &minus;
      </button>
      <span className="w-8 text-center text-lg font-bold tabular-nums">{quantity}</span>
      <button
        type="button"
        className={stepClass}
        aria-label={copy.addOne(item.name)}
        aria-disabled={quantity === maxQuantityPerItem}
        onClick={() => addItem(item.id)}
      >
        +
      </button>
    </div>
  );
}
