import { describe, expect, it } from "vitest";
import { shouldPlayLayer } from "./layerSound";

const calm = { previousCount: 1, count: 2, velocity: 800, secondsSinceLast: 1 };

describe("shouldPlayLayer", () => {
  it("plays when a layer lands on a calm scroll", () => {
    expect(shouldPlayLayer(calm)).toBe(true);
  });

  it.each([
    ["nothing landed", { count: 1 }],
    ["scrolling up", { count: 0, velocity: -800 }],
    ["scrolling fast", { velocity: 9000 }],
    ["another layer just played", { secondsSinceLast: 0.05 }],
  ])("stays quiet when %s", (_, change) => {
    expect(shouldPlayLayer({ ...calm, ...change })).toBe(false);
  });
});
