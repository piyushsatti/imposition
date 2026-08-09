// src/components/stat-card/: presentation-set completeness and band table
// boundaries. Same method as tests/unit/components/inbox-card.test.ts,
// applied to StatCard's own field set (label/value/trend/delta) and bands
// (full: all fields, stacked: label+value+trend glyph, minimal: value
// only).

import { describe, expect, it } from "vitest";
import { bucketToken } from "../../../src/shape";
import {
  SAMPLE_STAT_CARD,
  STAT_CARD_BANDS,
  STAT_CARD_FIELDS,
  STAT_CARD_PRESENTATIONS,
  StatCard,
  type StatCardPresentation,
} from "../../../src/components/stat-card";

const BANDS = ["full", "stacked", "minimal"] as const satisfies readonly StatCardPresentation[];
const VALID_FIELDS = new Set(Object.keys(STAT_CARD_FIELDS));

// ---- presentation-set completeness, no DOM/jsdom needed ------------------

describe("StatCard: presentation-set completeness, no DOM/jsdom needed", () => {
  it("declares exactly the three ladder bands, no more, no fewer", () => {
    expect(Object.keys(STAT_CARD_PRESENTATIONS).sort()).toEqual([...BANDS].sort());
  });

  for (const band of BANDS) {
    it(`band "${band}" declares a non-empty field list, every field valid`, () => {
      const declaration = STAT_CARD_PRESENTATIONS[band];
      expect(declaration.fields.length).toBeGreaterThan(0);
      for (const placement of declaration.fields) {
        expect(VALID_FIELDS.has(placement.field)).toBe(true);
      }
    });
  }

  it("declares its band table sorted descending by minEm, matching bucketToken's contract", () => {
    const minEms = STAT_CARD_BANDS.map((band) => band.minEm);
    const sortedDescending = [...minEms].sort((a, b) => b - a);
    expect(minEms).toEqual(sortedDescending);
  });

  it('band "full" declares all four fields', () => {
    const fields = STAT_CARD_PRESENTATIONS.full.fields.map((p) => p.field).sort();
    expect(fields).toEqual(["delta", "label", "trend", "value"]);
  });

  it('band "stacked" declares label+value+trend, delta dropped', () => {
    const fields = STAT_CARD_PRESENTATIONS.stacked.fields.map((p) => p.field).sort();
    expect(fields).toEqual(["label", "trend", "value"]);
  });

  it('band "minimal" declares value only', () => {
    const fields = STAT_CARD_PRESENTATIONS.minimal.fields.map((p) => p.field);
    expect(fields).toEqual(["value"]);
  });
});

// ---- reachability: StatCard's controlled path needs no renderer ----------

function propOf(el: unknown, key: string): unknown {
  const props = (el as { props?: Record<string, unknown> }).props;
  return props ? props[key] : undefined;
}

function collectFieldMarkers(node: unknown, out: Set<string>): void {
  if (node === null || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const child of node) collectFieldMarkers(child, out);
    return;
  }
  const el = node as { props?: Record<string, unknown> };
  if (el.props && typeof el.props === "object") {
    const field = el.props["data-stat-field"];
    if (typeof field === "string") out.add(field);
    if ("children" in el.props) collectFieldMarkers(el.props["children"], out);
  }
}

describe("StatCard: reachability, controlled path needs no renderer", () => {
  it('token "full": data-presentation is "full", every field marker present', () => {
    const tree = StatCard({ token: "full", ...SAMPLE_STAT_CARD });
    expect(propOf(tree, "data-presentation")).toBe("full");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    for (const field of Object.keys(STAT_CARD_FIELDS)) {
      expect(markers.has(field)).toBe(true);
    }
  });

  it('token "stacked": delta marker absent, label/value/trend present', () => {
    const tree = StatCard({ token: "stacked", ...SAMPLE_STAT_CARD });
    expect(propOf(tree, "data-presentation")).toBe("stacked");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    expect(markers.has("label")).toBe(true);
    expect(markers.has("value")).toBe(true);
    expect(markers.has("trend")).toBe(true);
    expect(markers.has("delta")).toBe(false);
  });

  it('token "minimal": only the value marker survives', () => {
    const tree = StatCard({ token: "minimal", ...SAMPLE_STAT_CARD });
    expect(propOf(tree, "data-presentation")).toBe("minimal");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    expect(markers.has("value")).toBe(true);
    for (const field of Object.keys(STAT_CARD_FIELDS).filter((f) => f !== "value")) {
      expect(markers.has(field)).toBe(false);
    }
  });

  it("the controlled path is hook-free: calling StatCard with a token needs no renderer", () => {
    expect(() => StatCard({ token: "full", ...SAMPLE_STAT_CARD })).not.toThrow();
  });

  it("the trend glyph carries an aria-label with the raw trend word", () => {
    const tree = StatCard({ token: "full", ...SAMPLE_STAT_CARD });

    function findTrendMarker(node: unknown): { props?: Record<string, unknown> } | null {
      if (node === null || typeof node !== "object") return null;
      if (Array.isArray(node)) {
        for (const child of node) {
          const found = findTrendMarker(child);
          if (found) return found;
        }
        return null;
      }
      const el = node as { props?: Record<string, unknown> };
      if (el.props?.["data-stat-field"] === "trend") return el;
      if (el.props && "children" in el.props) return findTrendMarker(el.props["children"]);
      return null;
    }

    const trendMarker = findTrendMarker(tree);
    expect(trendMarker).not.toBeNull();
    expect(trendMarker?.props?.["aria-label"]).toBe("up");
  });
});

// ---- band table boundaries (em math, non-16 root) -------------------------
// Boundary-anchored, just-below/at pairs, never a midpoint. Same bands as
// InboxCard: full >= 30em, stacked 18em-30em, minimal < 18em.

describe("StatCard band table (STAT_CARD_BANDS) via src/shape's bucketToken", () => {
  it("(479,16) is stacked: just below the 30em full boundary", () => {
    expect(bucketToken(479, 16, STAT_CARD_BANDS)).toBe("stacked");
  });

  it("(480,16) is full: at the 30em boundary", () => {
    expect(bucketToken(480, 16, STAT_CARD_BANDS)).toBe("full");
  });

  it("(287,16) is minimal: just below the 18em stacked boundary", () => {
    expect(bucketToken(287, 16, STAT_CARD_BANDS)).toBe("minimal");
  });

  it("(288,16) is stacked: at the 18em boundary", () => {
    expect(bucketToken(288, 16, STAT_CARD_BANDS)).toBe("stacked");
  });

  it("(599,20) is stacked: 29.95em at a non-16 root, proves em math is real, not hardcoded", () => {
    expect(bucketToken(599, 20, STAT_CARD_BANDS)).toBe("stacked");
  });

  it("(600,20) is full: exactly 30em at a non-16 root", () => {
    expect(bucketToken(600, 20, STAT_CARD_BANDS)).toBe("full");
  });

  it("a degenerate/zero width resolves to the narrowest band (minimal), never throws", () => {
    expect(bucketToken(0, 16, STAT_CARD_BANDS)).toBe("minimal");
  });
});
