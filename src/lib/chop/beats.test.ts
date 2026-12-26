import { describe, expect, it } from "vitest";
import { chopGame } from "@/config/site";
import { beatProgress, createBeats, createCountdown } from "./beats";

const { plan } = chopGame;
const beats = createBeats(plan);
const gaps = beats.slice(1).map((beat, index) => beat - (beats[index] ?? 0));

describe("createBeats", () => {
  it("starts at 90 BPM, ends near 120 BPM and never slows down", () => {
    expect(gaps[0]).toBeCloseTo(60 / 90);
    expect(gaps.at(-1)).toBeCloseTo(60 / 120, 1);
    gaps.slice(1).forEach((gap, index) => expect(gap).toBeLessThan(gaps[index] ?? 0));
  });

  it("lasts about 20 seconds", () => {
    expect(beats.at(-1)).toBeGreaterThan(19);
    expect(beats.at(-1)).toBeLessThanOrEqual(20);
  });
});

describe("createCountdown", () => {
  it("counts four steady beats into the first one", () => {
    const countdown = createCountdown(plan);
    expect(countdown).toHaveLength(4);
    expect(countdown.at(-1)).toBeCloseTo(-60 / 90);
  });
});

describe("beatProgress", () => {
  it("closes from one beat to the next", () => {
    expect(beatProgress([0, 1, 1.5], 0.25)).toBeCloseTo(0.25);
    expect(beatProgress([0, 1, 1.5], 1.25)).toBeCloseTo(0.5);
  });

  it("is empty before the first and after the last beat", () => {
    expect(beatProgress([0, 1], -0.1)).toBeNull();
    expect(beatProgress([0, 1], 1)).toBeNull();
  });
});
