"use client";

import { useEffect } from "react";
import { useUiStore } from "@/store/useUiStore";
import type { Direction, SectionId } from "@/types";

const directions: Partial<Record<string, Direction>> = { ArrowLeft: -1, ArrowRight: 1 };

/** Left and right arrows work anywhere on the page while the section is on screen. */
export function useArrowKeys(section: SectionId, onArrow: (direction: Direction) => void): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const direction = directions[event.key];
      const hasModifier = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
      if (!direction || hasModifier || useUiStore.getState().activeSection !== section) return;
      event.preventDefault();
      onArrow(direction);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [section, onArrow]);
}
