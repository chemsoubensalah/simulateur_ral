import { describe, expect, it } from "vitest";
import { falScores } from "@/lib/server/sam3Fal";

const img = (n: number) => ({ url: `https://x/${n}.png` });

describe("fal.ai SAM 3 output", () => {
  it("uses the score that metadata gives for each mask index", () => {
    const r = falScores({ masks: [img(0), img(1)], metadata: [{ index: 1, score: 0.3 }, { index: 0, score: 0.9 }] });
    expect(r.map((x) => x.score)).toEqual([0.9, 0.3]);
  });
  it("falls back to the top-level scores list, then to 1", () => {
    expect(falScores({ masks: [img(0), img(1)], scores: [0.8, 0.2] }).map((x) => x.score)).toEqual([0.8, 0.2]);
    expect(falScores({ masks: [img(0)], metadata: [{}] }).map((x) => x.score)).toEqual([1]);
  });
  it("handles an empty answer", () => {
    expect(falScores({})).toEqual([]);
  });
});
