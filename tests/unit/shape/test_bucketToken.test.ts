import { describe, expect, it } from "vitest";
import { bucketToken, type Band } from "../../../src/shape/bucketToken";

// Mirrors CRITERIA.md's shared InboxCard ladder (full >= 30em, stacked
// 18em-30em, minimal < 18em) as a plain caller-supplied band table, the
// same shape a future component's own module would export. bucketToken
// itself has no InboxCard-specific default; this table exists only in the
// test file.
const LADDER = [
  { token: "full", minEm: 30 },
  { token: "stacked", minEm: 18 },
  { token: "minimal", minEm: 0 },
] as const satisfies readonly Band[];

describe("bucketToken", () => {
  describe("boundary values at each band edge, 16px root", () => {
    it("18em (288px) is stacked, at the stacked boundary", () => {
      expect(bucketToken(288, 16, LADDER)).toBe("stacked");
    });

    it("17.9375em (287px) is minimal, just below the stacked boundary", () => {
      expect(bucketToken(287, 16, LADDER)).toBe("minimal");
    });

    it("30em (480px) is full, at the full boundary", () => {
      expect(bucketToken(480, 16, LADDER)).toBe("full");
    });

    it("29.9375em (479px) is stacked, just below the full boundary", () => {
      expect(bucketToken(479, 16, LADDER)).toBe("stacked");
    });

    it("far above the full boundary is still full", () => {
      expect(bucketToken(10_000, 16, LADDER)).toBe("full");
    });
  });

  describe("20px root: proves the em math is real, not hardcoded to 16", () => {
    it("360px at 20px root is 18em, so stacked", () => {
      expect(bucketToken(360, 20, LADDER)).toBe("stacked");
    });

    it("359px at 20px root is 17.95em, so minimal", () => {
      expect(bucketToken(359, 20, LADDER)).toBe("minimal");
    });

    it("600px at 20px root is 30em, so full", () => {
      expect(bucketToken(600, 20, LADDER)).toBe("full");
    });

    it("599px at 20px root is 29.95em, so stacked", () => {
      expect(bucketToken(599, 20, LADDER)).toBe("stacked");
    });
  });

  describe("custom band tables: bucketToken is not hardcoded to any one component's bands", () => {
    it("a two-band table (no middle rung) buckets narrow/wide", () => {
      const twoBand = [
        { token: "wide", minEm: 40 },
        { token: "narrow", minEm: 0 },
      ] as const satisfies readonly Band[];

      expect(bucketToken(39 * 16, 16, twoBand)).toBe("narrow");
      expect(bucketToken(40 * 16, 16, twoBand)).toBe("wide");
    });

    it("a five-band table resolves every rung in order", () => {
      const fiveBand = [
        { token: "xl", minEm: 64 },
        { token: "l", minEm: 48 },
        { token: "m", minEm: 32 },
        { token: "s", minEm: 16 },
        { token: "xs", minEm: 0 },
      ] as const satisfies readonly Band[];

      expect(bucketToken(70 * 16, 16, fiveBand)).toBe("xl");
      expect(bucketToken(50 * 16, 16, fiveBand)).toBe("l");
      expect(bucketToken(40 * 16, 16, fiveBand)).toBe("m");
      expect(bucketToken(20 * 16, 16, fiveBand)).toBe("s");
      expect(bucketToken(5 * 16, 16, fiveBand)).toBe("xs");
    });

    it("a single-band table always returns that one token", () => {
      const oneBand = [{ token: "only", minEm: 0 }] as const satisfies readonly Band[];

      expect(bucketToken(0, 16, oneBand)).toBe("only");
      expect(bucketToken(100_000, 16, oneBand)).toBe("only");
    });
  });

  describe("degenerate zero/negative width: falls back to the narrowest band, never throws", () => {
    it("zero width resolves to the last (narrowest) band", () => {
      expect(bucketToken(0, 16, LADDER)).toBe("minimal");
    });

    it("negative width resolves to the last (narrowest) band", () => {
      expect(bucketToken(-100, 16, LADDER)).toBe("minimal");
    });

    it("negative width still resolves even when the narrowest band's minEm is not 0", () => {
      const noZeroFloor = [
        { token: "wide", minEm: 40 },
        { token: "narrow", minEm: 10 },
      ] as const satisfies readonly Band[];

      // -50px is well below even the narrowest band's 10em threshold; the
      // catch-all still returns that band's token rather than throwing or
      // returning undefined.
      expect(bucketToken(-50, 16, noZeroFloor)).toBe("narrow");
    });
  });

  it("throws for an empty band table: a genuine caller bug, not a width to bucket", () => {
    expect(() => bucketToken(100, 16, [] as const)).toThrow(
      "bucketToken: bands must be non-empty",
    );
  });
});
