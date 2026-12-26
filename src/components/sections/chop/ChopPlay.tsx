"use client";

import { useEffect, useRef } from "react";
import { QuietButton } from "@/components/ui/QuietButton";
import { chopGame, copy } from "@/config/site";
import { stopChop, tapChop } from "@/lib/chop/chopSession";
import { multiplierFor } from "@/lib/chop/scoring";
import { formatScore } from "@/lib/formatPrice";
import { useChopStore } from "@/store/useChopStore";
import { sceneBlock } from "../useSceneSpace";
import { BeatLight } from "./BeatLight";
import { useBeatLight } from "./useBeatLight";

/** The whole section is the tap area. It reacts on press, not on release. */
export function ChopPlay() {
  const tapArea = useRef<HTMLButtonElement>(null);
  const { phase, countdown, score, streak, lastRating, skip } = useChopStore();
  const hasLight = useBeatLight();
  const multiplier = multiplierFor(streak, chopGame.rules);

  // The start button is gone, so move focus to where the game is played.
  useEffect(() => tapArea.current?.focus({ preventScroll: true }), []);

  return (
    <>
      <button
        ref={tapArea}
        type="button"
        data-chop-area
        aria-label={copy.chop.tapArea}
        className="absolute inset-0 cursor-pointer touch-manipulation select-none focus-visible:-outline-offset-8"
        onPointerDown={(event) => {
          if (event.button === 0) tapChop(event.timeStamp);
        }}
      />
      {hasLight && <BeatLight />}
      <div className="pointer-events-none relative flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div {...sceneBlock} className="grid grid-cols-3 items-end gap-2 md:w-112">
          <p>
            {copy.chop.score}
            <span className="block font-display text-3xl leading-none">{formatScore(score)}</span>
          </p>
          {phase === "countdown" ? (
            <p key={countdown} data-countdown className="landed text-center font-display text-6xl leading-none">
              {countdown}
            </p>
          ) : (
            <p className="text-center font-display text-xl leading-none">{lastRating && copy.chop.ratings[lastRating]}</p>
          )}
          <p className="text-right">
            {copy.chop.streak}
            <span className="block font-display text-3xl leading-none">
              {streak}
              {multiplier > 1 && <span className="ml-1.5 text-xl">x{multiplier}</span>}
            </span>
          </p>
        </div>
        <div {...sceneBlock} className="flex items-center justify-between gap-3">
          <p className="text-sm">{copy.chop.hint}</p>
          <QuietButton
            className="pointer-events-auto"
            onClick={() => {
              stopChop();
              skip();
            }}
          >
            {copy.chop.skip}
          </QuietButton>
        </div>
      </div>
    </>
  );
}
