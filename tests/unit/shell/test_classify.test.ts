import { describe, expect, it } from "vitest";
import { classify } from "../../../src/shell/classify";

describe("classify", () => {
  it("(599,800,16) is compact width", () => {
    expect(classify(599, 800, 16).widthClass).toBe("compact");
  });

  it("(600,800,16) is medium width", () => {
    expect(classify(600, 800, 16).widthClass).toBe("medium");
  });

  it("(839,800,16) is medium width", () => {
    expect(classify(839, 800, 16).widthClass).toBe("medium");
  });

  it("(840,800,16) is expanded width", () => {
    expect(classify(840, 800, 16).widthClass).toBe("expanded");
  });

  it("(852,393,16) is expanded width, compact height, twoPaneCapable false", () => {
    const result = classify(852, 393, 16);
    expect(result.widthClass).toBe("expanded");
    expect(result.heightClass).toBe("compact");
    expect(result.twoPaneCapable).toBe(false);
  });

  it("(840,480,16) is twoPaneCapable true", () => {
    expect(classify(840, 480, 16).twoPaneCapable).toBe(true);
  });

  it("(600,800,20) is 30em, so compact width: proves em math is real, not hardcoded", () => {
    expect(classify(600, 800, 20).widthClass).toBe("compact");
  });

  it("height boundary: (x,480,16) is regular", () => {
    expect(classify(700, 480, 16).heightClass).toBe("regular");
  });

  it("height boundary: (x,479,16) is compact", () => {
    expect(classify(700, 479, 16).heightClass).toBe("compact");
  });
});
