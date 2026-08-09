// src/components/message-view/: presentation-set completeness and band
// table boundaries. Same method as tests/unit/components/inbox-card.test.ts
// (S3/S4-style data completeness plus reachability of the controlled
// `token` path, no DOM/jsdom needed since MessageView's controlled path is
// a plain function call with zero hooks), run here against MessageView's
// own fields, presentations, and band table.

import { describe, expect, it } from "vitest";
import { bucketToken } from "../../../src/shape";
import {
  MESSAGE_VIEW_BANDS,
  MESSAGE_VIEW_FIELDS,
  MESSAGE_VIEW_PRESENTATIONS,
  MessageView,
  SAMPLE_MESSAGE_VIEW,
  type MessageViewPresentation,
} from "../../../src/components/message-view";

const BANDS = ["full", "stacked", "minimal"] as const satisfies readonly MessageViewPresentation[];
const VALID_FIELDS = new Set(Object.keys(MESSAGE_VIEW_FIELDS));

// ---- presentation-set completeness, no DOM/jsdom needed ------------------

describe("MessageView: presentation-set completeness, no DOM/jsdom needed", () => {
  it("declares exactly the three ladder bands, no more, no fewer", () => {
    expect(Object.keys(MESSAGE_VIEW_PRESENTATIONS).sort()).toEqual([...BANDS].sort());
  });

  for (const band of BANDS) {
    it(`band "${band}" declares a non-empty field list, every field valid`, () => {
      const declaration = MESSAGE_VIEW_PRESENTATIONS[band];
      expect(declaration.fields.length).toBeGreaterThan(0);
      for (const placement of declaration.fields) {
        expect(VALID_FIELDS.has(placement.field)).toBe(true);
      }
    });
  }

  it("declares its band table sorted descending by minEm, matching bucketToken's contract", () => {
    const minEms = MESSAGE_VIEW_BANDS.map((band) => band.minEm);
    const sortedDescending = [...minEms].sort((a, b) => b - a);
    expect(minEms).toEqual(sortedDescending);
  });

  it("full includes every declared field at least once (build task: full shows all header fields and body)", () => {
    const fullFields = new Set<string>(MESSAGE_VIEW_PRESENTATIONS.full.fields.map((f) => f.field));
    for (const field of Object.keys(MESSAGE_VIEW_FIELDS)) {
      expect(fullFields.has(field)).toBe(true);
    }
  });
});

// ---- reachability: MessageView's controlled path needs no renderer -------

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
    const field = el.props["data-message-field"];
    if (typeof field === "string") out.add(field);
    if ("children" in el.props) collectFieldMarkers(el.props["children"], out);
  }
}

describe("MessageView: reachability, controlled path needs no renderer", () => {
  it('token "full": data-presentation is "full", every field marker present', () => {
    const tree = MessageView({ token: "full", ...SAMPLE_MESSAGE_VIEW });
    expect(propOf(tree, "data-presentation")).toBe("full");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    for (const field of Object.keys(MESSAGE_VIEW_FIELDS)) {
      expect(markers.has(field)).toBe(true);
    }
  });

  it('token "stacked": build task\'s "collapses header to sender+subject": recipient and timestamp drop, body stays', () => {
    const tree = MessageView({ token: "stacked", ...SAMPLE_MESSAGE_VIEW });
    expect(propOf(tree, "data-presentation")).toBe("stacked");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    expect(markers.has("subject")).toBe(true);
    expect(markers.has("sender")).toBe(true);
    expect(markers.has("body")).toBe(true);
    expect(markers.has("recipient")).toBe(false);
    expect(markers.has("timestamp")).toBe(false);
  });

  it('token "minimal": build task\'s "subject + excerpt": only subject and body survive', () => {
    const tree = MessageView({ token: "minimal", ...SAMPLE_MESSAGE_VIEW });
    expect(propOf(tree, "data-presentation")).toBe("minimal");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    expect(markers.has("subject")).toBe(true);
    expect(markers.has("body")).toBe(true);
    expect(markers.has("sender")).toBe(false);
    expect(markers.has("recipient")).toBe(false);
    expect(markers.has("timestamp")).toBe(false);
  });

  it("the controlled path is hook-free: calling MessageView with a token needs no renderer", () => {
    expect(() => MessageView({ token: "full", ...SAMPLE_MESSAGE_VIEW })).not.toThrow();
  });
});

// ---- band table boundaries (em math, non-16 root) -------------------------
// Boundary-anchored, just-below/at pairs, never a midpoint (same convention
// as tests/ct/support/viewports.ts and inbox-card.test.ts's bucketToken
// table). Bands: full >= 30em, stacked 18em-30em, minimal < 18em.

describe("MessageView band table (MESSAGE_VIEW_BANDS) via src/shape's bucketToken", () => {
  it("(479,16) is stacked: just below the 30em full boundary", () => {
    expect(bucketToken(479, 16, MESSAGE_VIEW_BANDS)).toBe("stacked");
  });

  it("(480,16) is full: at the 30em boundary", () => {
    expect(bucketToken(480, 16, MESSAGE_VIEW_BANDS)).toBe("full");
  });

  it("(287,16) is minimal: just below the 18em stacked boundary", () => {
    expect(bucketToken(287, 16, MESSAGE_VIEW_BANDS)).toBe("minimal");
  });

  it("(288,16) is stacked: at the 18em boundary", () => {
    expect(bucketToken(288, 16, MESSAGE_VIEW_BANDS)).toBe("stacked");
  });

  it("a degenerate/zero width resolves to the narrowest band (minimal), never throws", () => {
    expect(bucketToken(0, 16, MESSAGE_VIEW_BANDS)).toBe("minimal");
  });
});
