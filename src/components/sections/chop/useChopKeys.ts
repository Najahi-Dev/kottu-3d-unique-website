"use client";

import { useEffect } from "react";
import { tapChop } from "@/lib/chop/chopSession";
import { isChopping, useChopStore } from "@/store/useChopStore";
import type { Side } from "@/types";

const sideKeys: Partial<Record<string, Side>> = { KeyF: "left", KeyJ: "right" };
/** Late taps after the last beat must not scroll the page or press a button. */
const coolDown = 700;

function isOtherControl(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest("a, button:not([data-chop-area])") !== null;
}

/** Space, F and J play the game. Other buttons on the page keep their Space key. */
export function useChopKeys(): void {
  useEffect(() => {
    let endedAt = -Infinity;
    const stopPhases = useChopStore.subscribe(({ phase }, previous) => {
      if (phase === "result" && isChopping(previous.phase)) endedAt = performance.now();
    });

    const onKey = (event: KeyboardEvent) => {
      const isPlaying = isChopping(useChopStore.getState().phase);
      if (!isPlaying && performance.now() - endedAt > coolDown) return;
      const side = sideKeys[event.code];
      if (event.code !== "Space" && !side) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.code === "Space" && isPlaying && isOtherControl(event.target)) return;
      event.preventDefault();
      if (isPlaying && event.type === "keydown" && !event.repeat) tapChop(event.timeStamp, side);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      stopPhases();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, []);
}
