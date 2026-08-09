// C2: unit-test reachability, arm A's half (CRITERIA.md; the full,
// both-arm proof file CRITERIA.md names,
// tests/unit/prototypes/shape1/test_reachability.test.ts, is assembled
// once arm B exists alongside it). vitest stays on its existing
// `environment: node` config, no jsdom install required.
//
// Method (CRITERIA.md C2 "Method", arm A): InboxCardA is a plain function
// component. Calling it directly, `InboxCardA(props)`, returns a React
// element tree (a plain JS object graph, no renderer, no DOM) with
// nothing that names a presentation, because presentation is a CSS
// decision (arm-a.css's `@container` rules), made at layout time, not a
// JS branch made at call time. "Pass" for this block means correctly
// demonstrating that assertion is unavailable, not finding a workaround.
//
// Cost of accepting arm A, recorded once here per CRITERIA.md's
// instruction: every future ladder instance's presentation assertions
// move out of tests/unit/ into tests/ct/ (Playwright, real browser, dev
// server required), because this reachability gap is structural (spike
// Q3: no matchMedia()-equivalent for container queries), not a gap in
// this one test.

import { describe, expect, it } from "vitest";
import { InboxCardA } from "../../../src/prototypes/shape1/arm-a/InboxCardA";
import { SAMPLE_INBOX_CARD } from "../../../src/prototypes/shape1/shared/InboxCard.contract";

// Recursively collects every prop key present anywhere in a React element
// tree. Plain object walk, no renderer, no DOM: exactly what "calling the
// function component directly" gives you, and exactly the surface a jsdom
// test would have to assert against if it could reach a presentation
// claim at all.
function collectPropKeys(node: unknown, keys: Set<string>): void {
  if (node === null || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const child of node) collectPropKeys(child, keys);
    return;
  }
  const el = node as { props?: Record<string, unknown> };
  if (el.props && typeof el.props === "object") {
    for (const key of Object.keys(el.props)) {
      keys.add(key);
      if (key === "children") collectPropKeys(el.props[key], keys);
    }
  }
}

describe("C2 unit-test reachability (CRITERIA.md), arm A", () => {
  it("no prop/attribute in the returned tree names the active presentation", () => {
    const tree = InboxCardA(SAMPLE_INBOX_CARD);
    const keys = new Set<string>();
    collectPropKeys(tree, keys);

    // The demonstration: nowhere in the whole prop set does a key encode
    // a presentation decision (full/stacked/minimal). CSS decides that,
    // invisibly to this walk, via the --presentation custom property in
    // arm-a.css, which this test never loads and jsdom could not evaluate
    // even if it did (spike Q3: no layout engine, `@container` never
    // runs).
    const presentationKeys = [...keys].filter((key) =>
      key.toLowerCase().includes("presentation"),
    );
    expect(presentationKeys).toEqual([]);
  });

  it("the returned tree shape is static: no JS-side branch exists to assert against", () => {
    // Same props, called twice: if any presentation decision were made in
    // JS, two independent calls could still legitimately differ only by
    // some hidden input this test doesn't control. They don't, because
    // there is no such input; the tree is a pure function of its declared
    // props, and the presentation lives entirely outside this function's
    // return value.
    const first = JSON.stringify(InboxCardA(SAMPLE_INBOX_CARD));
    const second = JSON.stringify(InboxCardA(SAMPLE_INBOX_CARD));
    expect(second).toEqual(first);
  });
});
