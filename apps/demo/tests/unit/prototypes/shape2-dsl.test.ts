// SHAPE-2 arm dsl: S3 (presentation-set completeness) and the reachability
// demonstration arm-b's own C2 test established
// (tests/unit/prototypes/arm-b-reachability.test.ts): InboxCardDsl's
// controlled path (`token` prop present) is a plain function call, zero
// hooks, so this whole file runs under vitest's existing `environment: node`
// config; nothing here needs jsdom or a mounted renderer, so the
// completeness check is trivially "assertable in jsdom without mounting a
// browser" per SHAPE-2 S3, it needs neither jsdom nor a browser.
//
// Two things are checked, deliberately kept separate:
// - completeness of the DATA (INBOX_CARD_PRESENTATIONS itself): every ladder
//   band declared, every declared field a real InboxCard field.
//   TypeScript already refuses to compile a missing band or an unknown field
//   (SHAPE-2 S4); this suite is the runtime demonstration a future gate
//   script could run without invoking tsc at all, by walking the same plain
//   object these tests walk.
// - reachability of the RENDERED tree: calling InboxCardDsl's controlled
//   path returns a real element tree with the declared fields present or
//   absent, the same proof shape as arm-b's C2 test, sourced from the single
//   shared renderer instead of a per-band switch.

import { describe, expect, it } from "vitest";
import { INBOX_CARD_PRESENTATIONS } from "../../../src/prototypes/shape2/arm-dsl/InboxCard.presentations";
import { InboxCardDsl } from "../../../src/prototypes/shape2/arm-dsl/InboxCardDsl";
import {
  INBOX_CARD_FIELDS,
  SAMPLE_INBOX_CARD,
  type InboxCardPresentation,
} from "../../../src/prototypes/shape1/shared/InboxCard.contract";

const BANDS = ["full", "stacked", "minimal"] as const satisfies readonly InboxCardPresentation[];
const VALID_FIELDS = new Set(Object.keys(INBOX_CARD_FIELDS));

// ---- S3: data completeness, no DOM/jsdom needed ------------------------

describe("S3: presentation-set completeness, no DOM/jsdom needed", () => {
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
});

// ---- reachability: arm-b's C2 pattern applied to arm dsl ----------------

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
    const field = el.props["data-ib-dsl-field"];
    if (typeof field === "string") out.add(field);
    if ("children" in el.props) collectFieldMarkers(el.props["children"], out);
  }
}

describe("reachability: InboxCardDsl's controlled path needs no renderer", () => {
  it('token "full": data-presentation is "full", every field marker present', () => {
    const tree = InboxCardDsl({ token: "full", ...SAMPLE_INBOX_CARD });
    expect(propOf(tree, "data-presentation")).toBe("full");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    for (const field of Object.keys(INBOX_CARD_FIELDS)) {
      expect(markers.has(field)).toBe(true);
    }
  });

  it('token "stacked": timestamp marker absent, everything else present', () => {
    const tree = InboxCardDsl({ token: "stacked", ...SAMPLE_INBOX_CARD });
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
    const tree = InboxCardDsl({ token: "minimal", ...SAMPLE_INBOX_CARD });
    expect(propOf(tree, "data-presentation")).toBe("minimal");

    const markers = new Set<string>();
    collectFieldMarkers(tree, markers);
    expect(markers.has("subject")).toBe(true);
    for (const field of Object.keys(INBOX_CARD_FIELDS).filter((f) => f !== "subject")) {
      expect(markers.has(field)).toBe(false);
    }
  });

  it("the controlled path is hook-free: calling InboxCardDsl with a token needs no renderer", () => {
    expect(() => InboxCardDsl({ token: "full", ...SAMPLE_INBOX_CARD })).not.toThrow();
  });
});
