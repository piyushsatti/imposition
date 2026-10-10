// C2: unit-test reachability, arm B's half (CRITERIA.md; the full,
// both-arm proof file CRITERIA.md names,
// tests/unit/prototypes/shape1/test_reachability.test.ts, is assembled
// once both arms exist alongside each other). vitest stays on its existing
// `environment: node` config, no jsdom install required.
//
// Method (CRITERIA.md C2 "Method", arm B): InboxCardB is a plain function
// component whose controlled path (`token` prop present) returns its
// element tree with zero hook calls (InboxCardB.tsx's early return, before
// InboxCardBMeasured is ever invoked). Calling it directly,
// `InboxCardB({ token: "stacked", ...SAMPLE_INBOX_CARD })`, returns a real
// React element tree (a plain JS object graph, no renderer, no DOM) that
// names its own presentation directly: `data-presentation` on the root,
// plus the presence/absence of each field's marker element
// (`data-ib-b-*`), because arm B's presentation is a JS branch made at
// call time, not a CSS decision made at layout time. This is the "yes"
// CRITERIA.md expects for arm B, the direct contrast to arm A's "no"
// (see ../../../src/prototypes/shape1/DECISION.md C2 result; arm A's
// reachability test was removed after the SHAPE-1 decision, commit
// c5e3d8e).

import { describe, expect, it } from "vitest";
import { InboxCardB } from "../../../src/prototypes/shape1/arm-b/InboxCardB";
import { bucketToken } from "../../../src/prototypes/shape1/arm-b/useContainerToken";
import { SAMPLE_INBOX_CARD } from "../../../src/prototypes/shape1/shared/InboxCard.contract";

// Reads a single prop off a React element, starting from `unknown` (same
// casting convention arm A's now-removed collectPropKeys used, see
// ../../../src/prototypes/shape1/DECISION.md and commit c5e3d8e): the cast
// is safe precisely because it originates from `unknown`, never from
// ReactElement's own generic `props` type.
function propOf(el: unknown, key: string): unknown {
  const props = (el as { props?: Record<string, unknown> }).props;
  return props ? props[key] : undefined;
}

// Recursively collects every element's `data-*` prop keys present anywhere
// in a React element tree. Same plain object walk arm A's now-removed
// collectPropKeys used (see ../../../src/prototypes/shape1/DECISION.md
// and commit c5e3d8e): calling the function component directly, no
// renderer, no DOM.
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

const FIELD_MARKERS = [
  "data-ib-b-subject",
  "data-ib-b-sender",
  "data-ib-b-preview",
  "data-ib-b-status",
  "data-ib-b-timestamp",
] as const;

describe("C2 unit-test reachability (CRITERIA.md), arm B", () => {
  it('token "full": data-presentation is "full" and every field marker is present', () => {
    const tree = InboxCardB({ token: "full", ...SAMPLE_INBOX_CARD });
    expect(propOf(tree, "data-presentation")).toBe("full");

    const keys = new Set<string>();
    collectDataAttrs(tree, keys);
    for (const marker of FIELD_MARKERS) {
      expect(keys.has(marker)).toBe(true);
    }
  });

  it('token "stacked": data-presentation is "stacked", timestamp marker absent', () => {
    const tree = InboxCardB({ token: "stacked", ...SAMPLE_INBOX_CARD });
    expect(propOf(tree, "data-presentation")).toBe("stacked");

    const keys = new Set<string>();
    collectDataAttrs(tree, keys);
    expect(keys.has("data-ib-b-subject")).toBe(true);
    expect(keys.has("data-ib-b-sender")).toBe(true);
    expect(keys.has("data-ib-b-preview")).toBe(true);
    expect(keys.has("data-ib-b-status")).toBe(true);
    expect(keys.has("data-ib-b-timestamp")).toBe(false);
  });

  it('token "minimal": data-presentation is "minimal", only the subject marker survives', () => {
    const tree = InboxCardB({ token: "minimal", ...SAMPLE_INBOX_CARD });
    expect(propOf(tree, "data-presentation")).toBe("minimal");

    const keys = new Set<string>();
    collectDataAttrs(tree, keys);
    expect(keys.has("data-ib-b-subject")).toBe(true);
    for (const marker of FIELD_MARKERS.filter((m) => m !== "data-ib-b-subject")) {
      expect(keys.has(marker)).toBe(false);
    }
  });

  it("the controlled path is hook-free: calling InboxCardB with a token needs no renderer", () => {
    // This whole file runs under vitest's `environment: node` (no DOM, no
    // React renderer mounted anywhere), so every call above already proves
    // this by not throwing "Invalid hook call: Hooks can only be called
    // inside the body of a function component." This test states the
    // demonstration explicitly, the same way arm A's now-removed
    // reachability test recorded arm A's "no" result as a named assertion,
    // not just an absence of errors (see
    // ../../../src/prototypes/shape1/DECISION.md and commit c5e3d8e).
    expect(() => InboxCardB({ token: "full", ...SAMPLE_INBOX_CARD })).not.toThrow();
  });
});

// ---- pure bucketing (band boundaries, non-16 root) --------------------
// Build task: "pure tests for the bucketing function at band boundaries
// (em math, non-16 root)". Same boundary-anchored convention as
// tests/ct/support/viewports.ts and tests/ct/prototypes/arm-b.spec.ts's
// WIDTH_EM table: just-below/at pairs, never a midpoint, because an
// off-by-one lives at the boundary. Bands per
// CRITERIA.md/shared/InboxCard.contract.ts: full >= 30em, stacked
// 18em-30em, minimal < 18em.
describe("bucketToken", () => {
  it("(479,16) is stacked: just below the 30em full boundary", () => {
    expect(bucketToken(479, 16)).toBe("stacked");
  });

  it("(480,16) is full: at the 30em boundary", () => {
    expect(bucketToken(480, 16)).toBe("full");
  });

  it("(287,16) is minimal: just below the 18em stacked boundary", () => {
    expect(bucketToken(287, 16)).toBe("minimal");
  });

  it("(288,16) is stacked: at the 18em boundary", () => {
    expect(bucketToken(288, 16)).toBe("stacked");
  });

  it("(599,20) is stacked: 29.95em at a non-16 root, proves em math is real, not hardcoded", () => {
    expect(bucketToken(599, 20)).toBe("stacked");
  });

  it("(600,20) is full: exactly 30em at a non-16 root", () => {
    expect(bucketToken(600, 20)).toBe("full");
  });
});
