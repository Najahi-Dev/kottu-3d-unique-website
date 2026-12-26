export type Rating = "perfect" | "good" | "miss";

export interface ScoringRules {
  perfectMs: number;
  goodMs: number;
  points: Record<Rating, number>;
  /** Highest streak first. */
  multipliers: readonly { streak: number; factor: number }[];
}

export interface ScoreState {
  /** One entry per beat. null means the beat is still open. */
  ratings: readonly (Rating | null)[];
  score: number;
  streak: number;
  bestStreak: number;
}

export function createScore(beatCount: number): ScoreState {
  return { ratings: Array.from({ length: beatCount }, () => null), score: 0, streak: 0, bestStreak: 0 };
}

/** The offset is tap time minus beat time, so early taps are negative. */
export function rateOffset(offsetSeconds: number, rules: ScoringRules): Rating {
  // Rounding to 0.01 ms keeps taps exactly on a limit inside it.
  const distance = Math.round(Math.abs(offsetSeconds) * 100_000) / 100;
  if (distance <= rules.perfectMs) return "perfect";
  return distance <= rules.goodMs ? "good" : "miss";
}

export function multiplierFor(streak: number, rules: ScoringRules): number {
  return rules.multipliers.find((step) => streak >= step.streak)?.factor ?? 1;
}

export function nearestBeat(beats: readonly number[], time: number): number {
  let nearest = 0;
  beats.forEach((beat, index) => {
    if (Math.abs(beat - time) < Math.abs((beats[nearest] ?? Infinity) - time)) nearest = index;
  });
  return nearest;
}

function closeBeat(state: ScoreState, beat: number, rating: Rating, rules: ScoringRules): ScoreState {
  const ratings = state.ratings.map((current, index) => (index === beat ? rating : current));
  if (rating === "miss") return { ...state, ratings, streak: 0 };
  const streak = state.streak + 1;
  return {
    ratings,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
    score: state.score + rules.points[rating] * multiplierFor(streak, rules),
  };
}

/**
 * Every tap spends the nearest beat, even when it is far off. A second tap on a
 * spent beat scores nothing and breaks the streak, so mashing cannot win.
 */
export function applyTap(
  state: ScoreState,
  beats: readonly number[],
  time: number,
  rules: ScoringRules,
): { state: ScoreState; rating: Rating } {
  const beat = nearestBeat(beats, time);
  const beatTime = beats[beat];
  if (beatTime === undefined || state.ratings[beat] !== null) {
    return { state: { ...state, streak: 0 }, rating: "miss" };
  }
  const rating = rateOffset(time - beatTime, rules);
  return { state: closeBeat(state, beat, rating, rules), rating };
}

/** Turns beats that can no longer be hit into misses. Returns the same state when nothing changed. */
export function closeMissedBeats(
  state: ScoreState,
  beats: readonly number[],
  time: number,
  rules: ScoringRules,
): ScoreState {
  return beats.reduce(
    (current, beat, index) =>
      current.ratings[index] === null && time - beat > rules.goodMs / 1000
        ? closeBeat(current, index, "miss", rules)
        : current,
    state,
  );
}

/** The best rank whose limit the score reaches. Works in any list order. */
export function rankForScore<T extends { minScore: number }>(score: number, ranks: readonly T[]): T | null {
  return ranks.reduce<T | null>(
    (best, rank) => (score >= rank.minScore && (!best || rank.minScore > best.minScore) ? rank : best),
    null,
  );
}

/** Which chopped look to show, from 0 (big pieces) to lastLevel (fully chopped). */
export function chopLevel(score: number, fullyChoppedScore: number, lastLevel: number): number {
  return Math.min(lastLevel, Math.floor((score / fullyChoppedScore) * lastLevel));
}
