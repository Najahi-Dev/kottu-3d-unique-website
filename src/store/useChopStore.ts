import { create } from "zustand";
import { storageKeys } from "@/config/site";
import { readStored, writeStored } from "@/lib/deviceStorage";
import type { Rating } from "@/lib/chop/scoring";
import type { ChopPhase, HitSource, RankId, Side } from "@/types";

export interface ChopResult {
  rankId: RankId;
  score: number;
  bestStreak: number;
  isNewBest: boolean;
}

export interface ChopHit {
  side: Side;
  /** null while practising in the countdown. */
  rating: Rating | null;
}

interface ChopState {
  phase: ChopPhase;
  /** Beats left before the first scored one. */
  countdown: number;
  score: number;
  streak: number;
  lastRating: Rating | null;
  hit: ChopHit | null;
  /** null in the result phase means the game was skipped. */
  result: ChopResult | null;
  bestScore: number;
  /** The rank printed on the bill. */
  stamp: RankId | null;
  skip: () => void;
  loadBestScore: () => void;
  stampBill: () => void;
  clearStamp: () => void;
}

const freshGame = { countdown: 0, score: 0, streak: 0, lastRating: null, hit: null, result: null };

export const useChopStore = create<ChopState>()((set) => ({
  phase: "idle",
  ...freshGame,
  bestScore: 0,
  stamp: null,
  skip: () => set({ ...freshGame, phase: "result" }),
  loadBestScore: () => {
    const stored = Number(readStored(storageKeys.bestScore));
    if (Number.isFinite(stored) && stored > 0) set({ bestScore: stored });
  },
  stampBill: () => set((state) => ({ stamp: state.result?.rankId ?? state.stamp })),
  clearStamp: () => set({ stamp: null }),
}));

export function resetChop(phase: "idle" | "countdown"): void {
  useChopStore.setState({ ...freshGame, phase });
}

export function finishChop(result: Omit<ChopResult, "isNewBest">): void {
  const { bestScore } = useChopStore.getState();
  const isNewBest = result.score > bestScore;
  if (isNewBest) writeStored(storageKeys.bestScore, String(result.score));
  useChopStore.setState({
    phase: "result",
    result: { ...result, isNewBest },
    bestScore: Math.max(bestScore, result.score),
  });
}

export function isChopping(phase: ChopPhase): boolean {
  return phase === "countdown" || phase === "playing";
}

function onHit(accepts: (hit: ChopHit) => boolean): HitSource {
  return (listener) =>
    useChopStore.subscribe(({ hit }, previous) => {
      if (hit && hit !== previous.hit && accepts(hit)) listener();
    });
}

/** Every swing of a blade. */
export const onChop = onHit(() => true);
export const onLeftChop = onHit(({ side }) => side === "left");
export const onRightChop = onHit(({ side }) => side === "right");
export const onScoredChop = onHit(({ rating }) => rating === "perfect" || rating === "good");
export const onPerfectChop = onHit(({ rating }) => rating === "perfect");
