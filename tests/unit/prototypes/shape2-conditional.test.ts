// S3 (SHAPE-2 binding criteria: presentation-set completeness). Every band
// declared in InboxCardCond's own band table (INBOX_CARD_COND_BANDS,
// ../../../src/prototypes/shape2/arm-cond/InboxCardCond.bands.ts) renders
// without throwing, and every field marker present in its output is one
// of the shared contract's known fields, both assertable in vitest's
// existing `environment: node` config (no jsdom, no browser needed), same
// reachability method
// ../../../src/prototypes/shape1/arm-b/InboxCardB.tsx's C2 test
// established (../../../src/prototypes/shape1/CRITERIA.md's C2): call the
// component as a plain function and inspect the returned React element
// tree, a plain JS object graph, no renderer.
//
// "Statically checkable by a future gate script" (S3): the per-band loop
// below drives its assertions off INBOX_CARD_COND_BANDS itself (imported,
// never hand-copied), so adding or removing a band changes what this file
// tests with zero edits to this file. A future gate script can catch the
// same "band declared but unhandled" defect this test proves at test time
// with a plain string search over InboxCardCond.tsx: every
// `INBOX_CARD_COND_BANDS[i].token` string must appear as a `case` label in
// that file's switch statement (no TS compiler invocation needed for that
// check, matching CRITERIA.md's own "no jsdom, no new dependency" method).

import { describe, expect, it } from "vitest";
import { InboxCardCond } from "../../../src/prototypes/shape2/arm-cond/InboxCardCond";
import { INBOX_CARD_COND_BANDS } from "../../../src/prototypes/shape2/arm-cond/InboxCardCond.bands";
import { SAMPLE_INBOX_CARD } from "../../../src/prototypes/shape1/shared/InboxCard.contract";

// Every field marker InboxCardCond.tsx can ever render, one per role in
// the shared contract
// (../../../src/prototypes/shape1/shared/InboxCard.contract.ts).
const KNOWN_FIELD_MARKERS = new Set([
  "data-ic-subject",
  "data-ic-sender",
  "data-ic-preview",
  "data-ic-status",
  "data-ic-timestamp",
]);

// Non-field structural/status markers InboxCardCond.tsx renders alongside
// field markers: the card root, its row wrappers, the status attribute,
// and the presentation attribute itself. Not a "field" in the shared
// contract's sense, so excluded from the per-band field-validity check
// below rather than added to KNOWN_FIELD_MARKERS.
const STRUCTURAL_MARKERS = new Set([
  "data-ic-card",
  "data-ic-row-primary",
  "data-ic-row-secondary",
  "data-status",
  "data-presentation",
]);

// Same plain object walk arm-b's reachability test uses (see
// ../../../src/prototypes/shape1/DECISION.md and commit c5e3d8e): calling
// the function component directly, no renderer, no DOM.
function propOf(el: unknown, key: string): unknown {
  const props = (el as { props?: Record<string, unknown> }).props;
  return props ? props[key] : undefined;
}

function collectDataAttrs(node: unknown, keys: Set<string>): void {
  if (node === null || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const child of node) collectDataAttrs(child, keys);
    return;
  }
  const el = node as { props?: Record<string, unknown> };
  if (el.props && typeof el.props === "object") {
    for (const key of Object.keys(el.props)) {
      if (key.startsWith("data-")) keys.add(key);
      if (key === "children") collectDataAttrs(el.props[key], keys);
    }
  }
}

describe("S3 presentation-set completeness (SHAPE-2), arm-cond", () => {
  it("declares exactly the three-band ladder the shared contract fixes: full, stacked, minimal", () => {
    expect(INBOX_CARD_COND_BANDS.map((b) => b.token)).toEqual(["full", "stacked", "minimal"]);
  });

  for (const band of INBOX_CARD_COND_BANDS) {
    describe(`band "${band.token}" (declared in INBOX_CARD_COND_BANDS)`, () => {
      it("is handled: renders without throwing, no renderer, no DOM", () => {
        expect(() => InboxCardCond({ token: band.token, ...SAMPLE_INBOX_CARD })).not.toThrow();
      });

      it("data-presentation on the root matches the declared token", () => {
        const tree = InboxCardCond({ token: band.token, ...SAMPLE_INBOX_CARD });
        expect(propOf(tree, "data-presentation")).toBe(band.token);
      });

      it("every field marker present is one of the shared contract's known fields", () => {
        const tree = InboxCardCond({ token: band.token, ...SAMPLE_INBOX_CARD });
        const keys = new Set<string>();
        collectDataAttrs(tree, keys);
        for (const key of keys) {
          if (STRUCTURAL_MARKERS.has(key)) continue;
          expect(KNOWN_FIELD_MARKERS.has(key)).toBe(true);
        }
      });
    });
  }

  it('band "full": every known field marker is present (single row, all fields)', () => {
    const tree = InboxCardCond({ token: "full", ...SAMPLE_INBOX_CARD });
    const keys = new Set<string>();
    collectDataAttrs(tree, keys);
    for (const marker of KNOWN_FIELD_MARKERS) {
      expect(keys.has(marker)).toBe(true);
    }
  });

  it('band "stacked": timestamp marker absent, everything else present (two lines, trend/metadata columns dropped)', () => {
    const tree = InboxCardCond({ token: "stacked", ...SAMPLE_INBOX_CARD });
    const keys = new Set<string>();
    collectDataAttrs(tree, keys);
    expect(keys.has("data-ic-timestamp")).toBe(false);
    for (const marker of ["data-ic-subject", "data-ic-sender", "data-ic-preview", "data-ic-status"]) {
      expect(keys.has(marker)).toBe(true);
    }
  });

  it('band "minimal": only the subject marker survives', () => {
    const tree = InboxCardCond({ token: "minimal", ...SAMPLE_INBOX_CARD });
    const keys = new Set<string>();
    collectDataAttrs(tree, keys);
    expect(keys.has("data-ic-subject")).toBe(true);
    for (const marker of ["data-ic-sender", "data-ic-preview", "data-ic-status", "data-ic-timestamp"]) {
      expect(keys.has(marker)).toBe(false);
    }
  });

  it("the controlled path is hook-free: calling InboxCardCond with a token needs no renderer", () => {
    // This whole file runs under vitest's `environment: node` (no DOM, no
    // React renderer mounted anywhere), so every call above already
    // proves this by not throwing "Invalid hook call". This test states
    // the demonstration explicitly, same convention as
    // ../../../src/prototypes/shape1/arm-b's C2 reachability test.
    expect(() => InboxCardCond({ token: "full", ...SAMPLE_INBOX_CARD })).not.toThrow();
  });
});
