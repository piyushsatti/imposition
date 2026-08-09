import { describe, expect, it } from "vitest";
import { contactSheetFileName, representativeWidthEm } from "../../../src/gallery/registry";
import type { Band } from "../../../src/shape";

// Mirrors the InboxCard-shaped ladder registry.ts's own components use
// (full >= 30em, stacked 18em-30em, minimal < 18em), sorted descending per
// bucketToken's contract, same as registry.ts's header comment documents
// for representativeWidthEm's own inputs.
const LADDER = [
  { token: "full", minEm: 30 },
  { token: "stacked", minEm: 18 },
  { token: "minimal", minEm: 0 },
] as const satisfies readonly Band[];

describe("representativeWidthEm", () => {
  describe("band edges", () => {
    it("widest band (index 0): its own minEm plus 5em headroom", () => {
      expect(representativeWidthEm(LADDER, 0)).toBe(35);
    });

    it("middle band: midpoint between its own minEm and the next-wider band's minEm", () => {
      // stacked (minEm 18) sits under full (minEm 30): (18 + 30) / 2 = 24.
      expect(representativeWidthEm(LADDER, 1)).toBe(24);
    });

    it("narrowest band: midpoint between its own minEm and the next-wider band's minEm", () => {
      // minimal (minEm 0) sits under stacked (minEm 18): (0 + 18) / 2 = 9.
      expect(representativeWidthEm(LADDER, 2)).toBe(9);
    });

    it("throws for an index past the end of the table", () => {
      expect(() => representativeWidthEm(LADDER, 3)).toThrow(
        "representativeWidthEm: index 3 out of range for a 3-band table",
      );
    });

    it("throws for a negative index", () => {
      expect(() => representativeWidthEm(LADDER, -1)).toThrow(
        "representativeWidthEm: index -1 out of range for a 3-band table",
      );
    });
  });

  describe("single-band table", () => {
    const ONE_BAND = [{ token: "only", minEm: 12 }] as const satisfies readonly Band[];

    it("index 0 has no next-wider band, so it is always the widest-band case: minEm plus 5em", () => {
      expect(representativeWidthEm(ONE_BAND, 0)).toBe(17);
    });

    it("throws for any index past the single band", () => {
      expect(() => representativeWidthEm(ONE_BAND, 1)).toThrow(
        "representativeWidthEm: index 1 out of range for a 1-band table",
      );
    });
  });

  it("throws for an empty band table rather than reading past it", () => {
    expect(() => representativeWidthEm([], 0)).toThrow(
      "representativeWidthEm: index 0 out of range for a 0-band table",
    );
  });
});

describe("contactSheetFileName", () => {
  it("joins component and band with a double-dash and a .png extension", () => {
    expect(contactSheetFileName("inbox-card", "full")).toBe("inbox-card--full.png");
  });

  it("uses the literal band token, not any width or label formatting", () => {
    expect(contactSheetFileName("stat-card", "minimal")).toBe("stat-card--minimal.png");
  });

  describe("name collisions", () => {
    it("two different (component, band) pairs are distinct filenames in the ordinary case", () => {
      const a = contactSheetFileName("inbox-card", "full");
      const b = contactSheetFileName("stat-card", "full");
      expect(a).not.toBe(b);
    });

    it("a component or band value that itself contains '--' can collide with an unrelated pair: pure string join, no escaping", () => {
      // "a--b" / "c" and "a" / "b--c" both format to "a--b--c.png": this
      // function does no delimiter-escaping, so callers are responsible
      // for keeping component/band values free of "--" (every real
      // registry.ts name and Band.token today is a plain kebab-case word,
      // so this never fires in practice, but the helper itself does not
      // guard against it).
      const first = contactSheetFileName("a--b", "c");
      const second = contactSheetFileName("a", "b--c");
      expect(first).toBe("a--b--c.png");
      expect(second).toBe("a--b--c.png");
      expect(first).toBe(second);
    });
  });
});
