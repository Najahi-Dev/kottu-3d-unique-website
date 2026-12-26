import { describe, expect, it } from "vitest";
import { fitScene, type SceneBox, type SceneFit, type SceneSpace } from "./sceneFit";

const box: SceneBox = { width: 4, top: 2, bottom: -1 };

function edges({ x, y, pixelsPerUnit }: SceneFit) {
  return {
    left: x - (box.width / 2) * pixelsPerUnit,
    right: x + (box.width / 2) * pixelsPerUnit,
    top: y - box.top * pixelsPerUnit,
    bottom: y - box.bottom * pixelsPerUnit,
  };
}

const phone: SceneSpace = {
  width: 360,
  height: 640,
  wordCentre: 180,
  wordLine: 120,
  blocks: [{ left: 16, right: 344, top: 400, bottom: 550 }],
};
const laptop: SceneSpace = {
  width: 1366,
  height: 650,
  wordCentre: 683,
  wordLine: 220,
  blocks: [
    { left: 32, right: 260, top: 570, bottom: 600 },
    { left: 1014, right: 1334, top: 490, bottom: 600 },
  ],
};

describe("fitScene", () => {
  it("stays between the word and the controls on a phone", () => {
    const fit = fitScene(phone, box, 200);
    const { left, right, top, bottom } = edges(fit);
    expect(fit.isBeside).toBe(false);
    expect(top).toBeGreaterThanOrEqual(120);
    expect(bottom).toBeLessThan(400);
    expect(left).toBeGreaterThan(0);
    expect(right).toBeLessThan(360);
  });

  it("uses the full height between corner controls on a wide screen", () => {
    const fit = fitScene(laptop, box, 200);
    const { right, bottom } = edges(fit);
    expect(fit.isBeside).toBe(true);
    expect(right).toBeLessThan(1014);
    expect(bottom).toBeGreaterThan(490);
    expect(bottom).toBeLessThan(650);
  });

  it("never grows past the largest scale", () => {
    expect(fitScene(laptop, box, 50).pixelsPerUnit).toBe(50);
  });

  it("stays visible when there is no room at all", () => {
    const blocks = [{ left: 0, right: 360, top: 100, bottom: 600 }];
    expect(fitScene({ ...phone, blocks }, box, 200).pixelsPerUnit).toBeGreaterThan(0);
  });
});
