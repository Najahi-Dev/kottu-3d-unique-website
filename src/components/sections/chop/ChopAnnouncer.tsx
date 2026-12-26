"use client";

import { chopGame, copy } from "@/config/site";
import { formatScore } from "@/lib/formatPrice";
import { useChopStore } from "@/store/useChopStore";

/** Always in the page, so screen readers notice when the result is filled in. */
export function ChopAnnouncer() {
  const result = useChopStore((state) => state.result);
  const rank = chopGame.ranks.find(({ id }) => id === result?.rankId);
  return (
    <p role="status" className="sr-only">
      {result &&
        rank &&
        `${rank.name}. ${copy.chop.score} ${formatScore(result.score)}. ${copy.chop.bestStreak} ${result.bestStreak}.`}
    </p>
  );
}
