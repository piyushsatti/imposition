// src/components/note-card/: presentation-set completeness and band table
// boundaries. Same method as tests/unit/components/inbox-card.test.ts and
// tests/unit/components/stat-card.test.ts: presentation completeness/
// reachability need no DOM (NoteCard's controlled `token` path is a plain
// function call with zero hooks), band boundaries run against src/shape's
// own bucketToken and NOTE_CARD_BANDS, boundary-anchored (just-below/at
// pairs, never a midpoint, an off-by-one lives at the boundary).

import { describe, expect, it } from "vitest";
import { bucketToken } from "../../../src/shape";
import {
  NOTE_CARD_BANDS,
  NOTE_CARD_FIELDS,
  NOTE_CARD_PRESENTATIONS,
  NoteCard,
  SAMPLE_NOTE_CARD,
  type NoteCardPresentation,
} from "../../../src/components/note-card";

const BANDS = ["full", "stacked", "minimal"] as const satisfies readonly NoteCardPresentation[];
const VALID_FIELDS = new Set(Object.keys(NOTE_CARD_FIELDS));

// ---- presentation-set completeness, no DOM/jsdom needed ------------------

describe("NoteCard: presentation-set completeness, no DOM/jsdom needed", () => {
  it("declares exactly the three ladder bands, no more, no fewer", () => {
    expect(Object.keys(NOTE_CARD_PRESENTATIONS).sort()).toEqual([...BANDS].sort());
  });

  for (const band of BANDS) {
    it(`band "${band}" declares a non-empty field list, every field valid`, () => {
      const declaration = NOTE_CARD_PRESENTATIONS[band];
      expect(declaration.fields.length).toBeGreaterThan(0);
      for (const placement of declaration.fields) {
        expect(VALID_FIELDS.has(placement.field)).toBe(true);
      }
    });
  }

  it("declares its band table sorted descending by minEm, matching bucketToken's contract", () => {
    const minEms = NOTE_CARD_BANDS.map((band) => band.minEm);
    const sortedDescending = [...minEms].sort((a, b) => b - a);
    expect(minEms).toEqual(sortedDescending);
  });
});

// ---- reachability: NoteCard's controlled path needs no renderer ----------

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
    const field = el.props["data-note-field"];
    if (typeof field === "string") out.add(field);
    if ("children" in el.props) collectFieldMarkers(el.props["children"], out);
  }
}

describe("NoteCard: reachability, controlled path needs no renderer", () => {
  it('token "full": data-presentation is "full", every field marker present', () => {
    const tree = NoteCard({ token: "full", ...SAMPLE_NOTE_CARD });
    expect(propOf(tree, "data-presentation")).toBe("full");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    for (const field of Object.keys(NOTE_CARD_FIELDS)) {
      expect(markers.has(field)).toBe(true);
    }
  });

  it('token "stacked": date marker absent, title/snippet present', () => {
    const tree = NoteCard({ token: "stacked", ...SAMPLE_NOTE_CARD });
    expect(propOf(tree, "data-presentation")).toBe("stacked");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    expect(markers.has("title")).toBe(true);
    expect(markers.has("snippet")).toBe(true);
    expect(markers.has("date")).toBe(false);
  });

  it('token "minimal": only the title marker survives', () => {
    const tree = NoteCard({ token: "minimal", ...SAMPLE_NOTE_CARD });
    expect(propOf(tree, "data-presentation")).toBe("minimal");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    expect(markers.has("title")).toBe(true);
    for (const field of Object.keys(NOTE_CARD_FIELDS).filter((f) => f !== "title")) {
      expect(markers.has(field)).toBe(false);
    }
  });

  it("the controlled path is hook-free: calling NoteCard with a token needs no renderer", () => {
    expect(() => NoteCard({ token: "full", ...SAMPLE_NOTE_CARD })).not.toThrow();
  });
});

// ---- band table boundaries (em math, non-16 root) -------------------------
// Boundary-anchored, just-below/at pairs, never a midpoint (same convention
// as tests/ct/support/viewports.ts and inbox-card.test.ts). Bands: full >=
// 30em, stacked 18em-30em, minimal < 18em.

describe("NoteCard band table (NOTE_CARD_BANDS) via src/shape's bucketToken", () => {
  it("(479,16) is stacked: just below the 30em full boundary", () => {
    expect(bucketToken(479, 16, NOTE_CARD_BANDS)).toBe("stacked");
  });

  it("(480,16) is full: at the 30em boundary", () => {
    expect(bucketToken(480, 16, NOTE_CARD_BANDS)).toBe("full");
  });

  it("(287,16) is minimal: just below the 18em stacked boundary", () => {
    expect(bucketToken(287, 16, NOTE_CARD_BANDS)).toBe("minimal");
  });

  it("(288,16) is stacked: at the 18em boundary", () => {
    expect(bucketToken(288, 16, NOTE_CARD_BANDS)).toBe("stacked");
  });

  it("(599,20) is stacked: 29.95em at a non-16 root, proves em math is real, not hardcoded", () => {
    expect(bucketToken(599, 20, NOTE_CARD_BANDS)).toBe("stacked");
  });

  it("(600,20) is full: exactly 30em at a non-16 root", () => {
    expect(bucketToken(600, 20, NOTE_CARD_BANDS)).toBe("full");
  });

  it("a degenerate/zero width resolves to the narrowest band (minimal), never throws", () => {
    expect(bucketToken(0, 16, NOTE_CARD_BANDS)).toBe("minimal");
  });
});
