import { create } from "zustand";
import { menuOrder } from "@/config/site";
import type { CanvasStatus, Direction, MenuItemId, SectionId } from "@/types";

interface UiState {
  activeSection: SectionId;
  canvasStatus: CanvasStatus;
  kottu: MenuItemId;
  /** The way the last swipe went. */
  kottuDirection: Direction;
  setActiveSection: (id: SectionId) => void;
  setCanvasStatus: (status: CanvasStatus) => void;
  changeKottu: (direction: Direction) => void;
}

function neighbour(id: MenuItemId, direction: Direction): MenuItemId {
  const index = (menuOrder.indexOf(id) + direction + menuOrder.length) % menuOrder.length;
  return menuOrder[index] ?? id;
}

export const useUiStore = create<UiState>()((set) => ({
  activeSection: "hero",
  canvasStatus: "loading",
  kottu: "chicken",
  kottuDirection: 1,
  setActiveSection: (activeSection) => set({ activeSection }),
  setCanvasStatus: (canvasStatus) => set({ canvasStatus }),
  changeKottu: (direction) =>
    set((state) => ({ kottu: neighbour(state.kottu, direction), kottuDirection: direction })),
}));
