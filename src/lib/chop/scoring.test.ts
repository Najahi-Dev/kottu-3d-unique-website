import { describe, expect, it } from "vitest";
import { chopGame } from "@/config/site";
import { createBeats } from "./beats";
import {
  applyTap,
  chopLevel,
  closeMissedBeats,
  createScore,
  multiplierFor,
  nearestBeat,
  rankForScore,
  rateOffset,
  type ScoreState,
} from "./scoring";

const { rules, ranks, plan } = chopGame;
const beats = createBeats(plan);

function play(taps: readonly number[]): ScoreState {
  const tapped = taps.reduce((state, time) => {
    const open = closeMissedBeats(state, beats, time, rules);
    return applyTap(open, beats, time, rules).state;
  }, createScore(beats.length));
  return closeMissedBeats(tapped, beats, Infinity, rules);
}

describe("rateOffset", () => {
  it.each([
    [0, "perfect"],
    [-0.07, "perfect"],
    [0.07, "perfect"],
    [-0.0701, "good"],
    [0.0701, "good"],
    [-0.14, "good"],
    [0.14, "good"],
    [-0.1401, "miss"],
    [0.1401, "miss"],
  ])("rates a tap %s seconds from the beat as %s", (offset, rating) => {
    expect(rateOffset(offset, rules)).toBe(rating);
  });
});

describe("applyTap", () => {
  const twoBeats = [0, 0.6];

  it("scores an exact tap", () => {
    const { state, rating } = applyTap(createScore(2), twoBeats, 0, rules);
    expect(rating).toBe("perfect");
    expect(state).toMatchObject({ score: 100, streak: 1, bestStreak: 1, ratings: ["perfect", null] });
  });

  it("scores a slightly late tap as good", () => {
    const { state, rating } = applyTap(createScore(2), twoBeats, 0.1, rules);
    expect(rating).toBe("good");
    expect(state.score).toBe(50);
  });

  it("spends the beat on a tap that is much too early", () => {
    const early = applyTap(createScore(2), twoBeats, 0.35, rules);
    expect(early.rating).toBe("miss");
    expect(early.state.ratings).toEqual([null, "miss"]);
    expect(applyTap(early.state, twoBeats, 0.6, rules).state.score).toBe(0);
  });

  it("counts a double tap once and breaks the streak", () => {
    const first = applyTap(createScore(2), twoBeats, 0, rules).state;
    const second = applyTap(first, twoBeats, 0.05, rules);
    expect(second.rating).toBe("miss");
    expect(second.state).toMatchObject({ score: 100, streak: 0, bestStreak: 1, ratings: ["perfect", null] });
  });

  it("survives having no beats", () => {
    expect(applyTap(createScore(0), [], 1, rules).rating).toBe("miss");
  });
});

describe("closeMissedBeats", () => {
  it("keeps a beat open until its window has passed", () => {
    const state = createScore(2);
    expect(closeMissedBeats(state, [0, 0.6], 0.14, rules)).toBe(state);
    expect(closeMissedBeats(state, [0, 0.6], 0.15, rules).ratings).toEqual(["miss", null]);
  });

  it("resets the streak but keeps the best one", () => {
    const hit = applyTap(createScore(2), [0, 0.6], 0, rules).state;
    expect(closeMissedBeats(hit, [0, 0.6], 2, rules)).toMatchObject({ streak: 0, bestStreak: 1, score: 100 });
  });
});

describe("multipliers", () => {
  it.each([
    [0, 1],
    [7, 1],
    [8, 2],
    [15, 2],
    [16, 3],
    [40, 3],
  ])("gives a streak of %i the factor %i", (streak, factor) => {
    expect(multiplierFor(streak, rules)).toBe(factor);
  });

  it("applies from the 8th and 16th hit in a row", () => {
    expect(play(beats.slice(0, 7)).score).toBe(700);
    expect(play(beats.slice(0, 8)).score).toBe(900);
    expect(play(beats.slice(0, 15)).score).toBe(2300);
    expect(play(beats.slice(0, 16)).score).toBe(2600);
  });
});

describe("nearestBeat", () => {
  it("picks the closest beat on either side", () => {
    expect(nearestBeat([0, 1, 2], 1.4)).toBe(1);
    expect(nearestBeat([0, 1, 2], 1.6)).toBe(2);
    expect(nearestBeat([0, 1, 2], -5)).toBe(0);
  });
});

describe("ranks", () => {
  it("changes rank exactly at each limit", () => {
    for (const rank of ranks) {
      expect(rankForScore(rank.minScore, ranks)?.id).toBe(rank.id);
      if (rank.minScore > 0) expect(rankForScore(rank.minScore - 1, ranks)?.id).not.toBe(rank.id);
    }
  });
});

describe("chopLevel", () => {
  it("moves from big pieces to fully chopped", () => {
    expect(chopLevel(0, 4000, 4)).toBe(0);
    expect(chopLevel(999, 4000, 4)).toBe(0);
    expect(chopLevel(1000, 4000, 4)).toBe(1);
    expect(chopLevel(9000, 4000, 4)).toBe(4);
  });
});

describe("whole games", () => {
  const topRank = rankForScore(Infinity, ranks)?.id;
  const lowRank = rankForScore(0, ranks)?.id;

  it("gives careful tapping the top rank", () => {
    const wobble = beats.map((beat, index) => beat + (index % 2 === 0 ? 0.04 : -0.04));
    expect(rankForScore(play(wobble).score, ranks)?.id).toBe(topRank);
  });

  it.each([4, 5, 6, 8, 10, 12, 15])("keeps mashing at %i taps a second in the lowest rank", (rate) => {
    const seconds = plan.seconds + 0.3;
    for (let phase = 0; phase < 1; phase += 0.2) {
      const taps = Array.from({ length: Math.floor(seconds * rate) }, (_, index) => (index + phase) / rate - 0.3);
      expect(rankForScore(play(taps).score, ranks)?.id).toBe(lowRank);
    }
  });

  it("scores nothing without taps", () => {
    expect(play([])).toMatchObject({ score: 0, bestStreak: 0 });
  });
});
