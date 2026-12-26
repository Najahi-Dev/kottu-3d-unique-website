"use client";

import { Button } from "@/components/ui/Button";
import { QuietButton } from "@/components/ui/QuietButton";
import { chopGame, copy } from "@/config/site";
import { startChop } from "@/lib/chop/chopSession";
import { formatScore } from "@/lib/formatPrice";
import { useChopStore } from "@/store/useChopStore";
import { useOrderStore } from "@/store/useOrderStore";
import { useUiStore } from "@/store/useUiStore";
import { sceneBlock } from "../useSceneSpace";

export function ChopResult() {
  const result = useChopStore((state) => state.result);
  const stampBill = useChopStore((state) => state.stampBill);
  const bestScore = useChopStore((state) => state.bestScore);
  const kottu = useUiStore((state) => state.kottu);
  const addItem = useOrderStore((state) => state.addItem);
  const rank = chopGame.ranks.find(({ id }) => id === result?.rankId);

  return (
    <div className="result-panel flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div {...sceneBlock} className="leading-snug">
        <p className="font-display text-2xl leading-tight md:text-4xl">{rank?.name ?? copy.chop.skippedTitle}</p>
        <p>{rank?.line ?? copy.chop.skippedLine}</p>
        {result && (
          <p className="flex flex-wrap gap-x-4 font-bold">
            <span>
              {copy.chop.score} {formatScore(result.score)}
            </span>
            <span>
              {copy.chop.bestStreak} {result.bestStreak}
            </span>
            <span>{result.isNewBest ? copy.chop.newBest : `${copy.chop.bestScore} ${formatScore(bestScore)}`}</span>
          </p>
        )}
      </div>
      <div {...sceneBlock} className="flex flex-col gap-2 md:w-80">
        <Button
          onClick={() => {
            addItem(kottu);
            stampBill();
          }}
        >
          {copy.chop.addKottu}
        </Button>
        <QuietButton onClick={() => void startChop()}>{result ? copy.chop.again : copy.chop.start}</QuietButton>
      </div>
    </div>
  );
}
