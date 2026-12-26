"use client";

import { copy } from "@/config/site";
import { useOrderStore } from "@/store/useOrderStore";
import type { MenuItemId } from "@/types";
import { Button } from "./Button";

interface AddToOrderButtonProps {
  itemId: MenuItemId;
  className?: string;
}

export function AddToOrderButton({ itemId, className }: AddToOrderButtonProps) {
  const addItem = useOrderStore((state) => state.addItem);
  return (
    <Button className={className} onClick={() => addItem(itemId)}>
      {copy.addToOrder}
    </Button>
  );
}
