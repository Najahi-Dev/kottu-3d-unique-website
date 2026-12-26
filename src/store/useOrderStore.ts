import { create } from "zustand";
import { maxQuantityPerItem, menu } from "@/config/site";
import type { HitSource, MenuItemId } from "@/types";

type Quantities = Record<MenuItemId, number>;

interface OrderState {
  quantities: Quantities;
  addItem: (id: MenuItemId) => void;
  removeItem: (id: MenuItemId) => void;
  clear: () => void;
}

const emptyOrder: Quantities = { chicken: 0, cheese: 0, egg: 0, vegetable: 0 };

function changeQuantity(quantities: Quantities, id: MenuItemId, change: 1 | -1): Quantities {
  const next = Math.min(maxQuantityPerItem, Math.max(0, quantities[id] + change));
  return { ...quantities, [id]: next };
}

export const useOrderStore = create<OrderState>()((set) => ({
  quantities: emptyOrder,
  addItem: (id) => set((state) => ({ quantities: changeQuantity(state.quantities, id, 1) })),
  removeItem: (id) => set((state) => ({ quantities: changeQuantity(state.quantities, id, -1) })),
  clear: () => set({ quantities: emptyOrder }),
}));

export function selectCount({ quantities }: OrderState): number {
  return Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0);
}

export function selectTotal({ quantities }: OrderState): number {
  return Object.values(menu).reduce((sum, item) => sum + item.price * quantities[item.id], 0);
}

export const onItemAdded: HitSource = (listener) =>
  useOrderStore.subscribe((state, previous) => {
    if (selectCount(state) > selectCount(previous)) listener();
  });
