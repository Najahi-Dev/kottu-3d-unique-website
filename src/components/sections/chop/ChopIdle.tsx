"use client";

import { Button } from "@/components/ui/Button";
import { QuietButton } from "@/components/ui/QuietButton";
import { copy } from "@/config/site";
import { startChop } from "@/lib/chop/chopSession";
import { formatScore } from "@/lib/formatPrice";
import { useChopStore } from "@/store/useChopStore";
import { sceneBlock } from "../useSceneSpace";
import { useBeatLight } from "./useBeatLight";

export function ChopIdle() {
  const bestScore = useChopStore((state) => state.bestScore);
  const skip = useChopStore((state) => state.skip);
  const hasLight = useBeatLight();

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div {...sceneBlock}>
        <p className="text-lg font-bold leading-snug md:text-xl">
          {hasLight ? copy.chop.lineWithLight : copy.chop.line}
        </p>
        {bestScore > 0 && (
          <p>
            {copy.chop.bestScore}: <span className="font-bold">{formatScore(bestScore)}</span>
          </p>
        )}
      </div>
      <div {...sceneBlock} className="flex flex-col gap-2 md:w-80">
        <Button onClick={() => void startChop()}>{copy.chop.start}</Button>
        <QuietButton onClick={skip}>{copy.chop.skip}</QuietButton>
      </div>
    </div>
  );
}
