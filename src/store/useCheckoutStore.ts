import { create } from "zustand";
import { menuOrder } from "@/config/site";
import { stopHits } from "@/lib/audio/engine";
import type { OrderMethod } from "@/lib/order/orderForm";
import { createOrderNumber, type OrderLine } from "@/lib/order/parcels";
import type { CheckoutPhase, MenuItemId, RankId } from "@/types";
import { useChopStore } from "./useChopStore";
import { selectCount, selectTotal, useOrderStore } from "./useOrderStore";

/** What the bill needs. Name, phone and address never leave the form. */
export interface PlacedOrder {
  number: string;
  method: OrderMethod;
  lines: readonly OrderLine[];
  total: number;
  rankId: RankId | null;
}

interface CheckoutState {
  phase: CheckoutPhase;
  order: PlacedOrder | null;
  /** Lines whose parcels are in the bag. */
  packedIds: readonly MenuItemId[];
  /** Does nothing while an order is being packed, so a double click places one order. */
  placeOrder: (method: OrderMethod, hasScene: boolean) => void;
  tickLine: (id: MenuItemId) => void;
  finishPacking: () => void;
  startNewOrder: () => void;
}

export const useCheckoutStore = create<CheckoutState>()((set, get) => ({
  phase: "editing",
  order: null,
  packedIds: [],
  placeOrder: (method, hasScene) => {
    const basket = useOrderStore.getState();
    if (get().phase !== "editing" || selectCount(basket) === 0) return;
    const lines = menuOrder
      .map((id) => ({ id, quantity: basket.quantities[id] }))
      .filter((line) => line.quantity > 0);
    const order = {
      number: createOrderNumber(),
      method,
      lines,
      total: selectTotal(basket),
      rankId: useChopStore.getState().stamp,
    };
    set({ order, packedIds: [], phase: hasScene ? "packing" : "packed" });
    // From here on, anything added belongs to the next order.
    basket.clear();
    useChopStore.getState().clearStamp();
  },
  tickLine: (id) => set((state) => ({ packedIds: [...state.packedIds, id] })),
  finishPacking: () => {
    if (get().phase === "packing") set({ phase: "packed" });
  },
  startNewOrder: () => set({ phase: "editing", order: null, packedIds: [] }),
}));

export function skipPacking(): void {
  stopHits();
  useCheckoutStore.getState().finishPacking();
}
