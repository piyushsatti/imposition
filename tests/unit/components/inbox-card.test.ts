// src/components/inbox-card/: presentation-set completeness and band
// table boundaries. Same method as
// tests/unit/prototypes/shape2-dsl.test.ts (S3/S4, data completeness +
// reachability of the controlled `token` path, no DOM/jsdom needed since
// InboxCard's controlled path is a plain function call with zero hooks)
// plus tests/unit/prototypes/arm-b-reachability.test.ts's boundary-anchored
// bucketToken table (just-below/at pairs, never a midpoint, an off-by-one
// lives at the boundary), run here against src/shape's own bucketToken and
// INBOX_CARD_BANDS instead of the prototype's copies.

import { describe, expect, it } from "vitest";
import { bucketToken } from "../../../src/shape";
import {
  INBOX_CARD_BANDS,
  INBOX_CARD_FIELDS,
  INBOX_CARD_PRESENTATIONS,
  InboxCard,
  SAMPLE_INBOX_CARD,
  type InboxCardPresentation,
} from "../../../src/components/inbox-card";

const BANDS = ["full", "stacked", "minimal"] as const satisfies readonly InboxCardPresentation[];
const VALID_FIELDS = new Set(Object.keys(INBOX_CARD_FIELDS));

// ---- presentation-set completeness, no DOM/jsdom needed ------------------

describe("InboxCard: presentation-set completeness, no DOM/jsdom needed", () => {
  it("declares exactly the three ladder bands, no more, no fewer", () => {
    expect(Object.keys(INBOX_CARD_PRESENTATIONS).sort()).toEqual([...BANDS].sort());
  });

  for (const band of BANDS) {
    it(`band "${band}" declares a non-empty field list, every field valid`, () => {
      const declaration = INBOX_CARD_PRESENTATIONS[band];
      expect(declaration.fields.length).toBeGreaterThan(0);
      for (const placement of declaration.fields) {
        expect(VALID_FIELDS.has(placement.field)).toBe(true);
      }
    });
  }

  it("declares its band table sorted descending by minEm, matching bucketToken's contract", () => {
    const minEms = INBOX_CARD_BANDS.map((band) => band.minEm);
    const sortedDescending = [...minEms].sort((a, b) => b - a);
    expect(minEms).toEqual(sortedDescending);
  });
});

// ---- reachability: InboxCard's controlled path needs no renderer ---------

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
    const field = el.props["data-inbox-field"];
    if (typeof field === "string") out.add(field);
    if ("children" in el.props) collectFieldMarkers(el.props["children"], out);
  }
}

describe("InboxCard: reachability, controlled path needs no renderer", () => {
  it('token "full": data-presentation is "full", every field marker present', () => {
    const tree = InboxCard({ token: "full", ...SAMPLE_INBOX_CARD });
    expect(propOf(tree, "data-presentation")).toBe("full");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    for (const field of Object.keys(INBOX_CARD_FIELDS)) {
      expect(markers.has(field)).toBe(true);
    }
  });

  it('token "stacked": timestamp marker absent, everything else present', () => {
    const tree = InboxCard({ token: "stacked", ...SAMPLE_INBOX_CARD });
    expect(propOf(tree, "data-presentation")).toBe("stacked");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    expect(markers.has("subject")).toBe(true);
    expect(markers.has("sender")).toBe(true);
    expect(markers.has("preview")).toBe(true);
    expect(markers.has("status")).toBe(true);
    expect(markers.has("timestamp")).toBe(false);
  });

  it('token "minimal": only the subject marker survives', () => {
    const tree = InboxCard({ token: "minimal", ...SAMPLE_INBOX_CARD });
    expect(propOf(tree, "data-presentation")).toBe("minimal");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    expect(markers.has("subject")).toBe(true);
    for (const field of Object.keys(INBOX_CARD_FIELDS).filter((f) => f !== "subject")) {
      expect(markers.has(field)).toBe(false);
    }
  });

  it("the controlled path is hook-free: calling InboxCard with a token needs no renderer", () => {
    expect(() => InboxCard({ token: "full", ...SAMPLE_INBOX_CARD })).not.toThrow();
  });
});

// ---- band table boundaries (em math, non-16 root) -------------------------
// Boundary-anchored, just-below/at pairs, never a midpoint (same convention
// as tests/ct/support/viewports.ts and arm-b-reachability.test.ts's
// bucketToken table). Bands: full >= 30em, stacked 18em-30em, minimal <
// 18em.

describe("InboxCard band table (INBOX_CARD_BANDS) via src/shape's bucketToken", () => {
  it("(479,16) is stacked: just below the 30em full boundary", () => {
    expect(bucketToken(479, 16, INBOX_CARD_BANDS)).toBe("stacked");
  });

  it("(480,16) is full: at the 30em boundary", () => {
    expect(bucketToken(480, 16, INBOX_CARD_BANDS)).toBe("full");
  });

  it("(287,16) is minimal: just below the 18em stacked boundary", () => {
    expect(bucketToken(287, 16, INBOX_CARD_BANDS)).toBe("minimal");
  });

  it("(288,16) is stacked: at the 18em boundary", () => {
    expect(bucketToken(288, 16, INBOX_CARD_BANDS)).toBe("stacked");
  });

  it("(599,20) is stacked: 29.95em at a non-16 root, proves em math is real, not hardcoded", () => {
    expect(bucketToken(599, 20, INBOX_CARD_BANDS)).toBe("stacked");
  });

  it("(600,20) is full: exactly 30em at a non-16 root", () => {
    expect(bucketToken(600, 20, INBOX_CARD_BANDS)).toBe("full");
  });

  it("a degenerate/zero width resolves to the narrowest band (minimal), never throws", () => {
    expect(bucketToken(0, 16, INBOX_CARD_BANDS)).toBe("minimal");
  });
});
