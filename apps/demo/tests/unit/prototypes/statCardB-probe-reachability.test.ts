// Authoring probe (arm B): jsdom was requested for this unit test, but
// the repo's vitest is `environment: "node"` with no jsdom installed
// (CRITERIA.md C2, and this task's own no-new-dependency rule forbids
// adding it). Substituting the repo's actual working method instead,
// same as arm-b-reachability.test.ts / InboxCardB.tsx's C2 approach:
// StatCardB is a plain function when called with an explicit `token`, so
// it can be invoked directly and its returned React element tree
// inspected, no renderer/DOM required.

import { describe, expect, it } from "vitest";
import { StatCardB } from "../../../src/prototypes/shape1/arm-b/probe/StatCardB";
import {
  SAMPLE_STAT_CARD,
  type StatCardPresentation,
} from "../../../src/prototypes/shape1/arm-b/probe/StatCard.contract";

interface ElementLike {
  props?: Record<string, unknown>;
}

function presentationOf(token: StatCardPresentation): unknown {
  const element = StatCardB({ token, ...SAMPLE_STAT_CARD }) as unknown as ElementLike;
  return element.props?.["data-presentation"];
}

function hasDescendantWithProp(node: unknown, propName: string): boolean {
  if (node === null || typeof node !== "object") return false;
  const props = (node as ElementLike).props;
  if (!props) return false;
  if (propName in props) return true;
  const children = props.children;
  const list = Array.isArray(children) ? children : [children];
  return list.some((child) => hasDescendantWithProp(child, propName));
}

describe("StatCardB token->presentation reachability (probe, C2-style)", () => {
  it("token=minimal renders the minimal presentation", () => {
    expect(presentationOf("minimal")).toBe("minimal");
  });

  it("token=stacked renders the stacked presentation", () => {
    expect(presentationOf("stacked")).toBe("stacked");
  });

  it("token=full renders the full presentation", () => {
    expect(presentationOf("full")).toBe("full");
  });

  it("full includes delta and updatedAt; stacked/minimal drop updatedAt, minimal also drops delta", () => {
    const full = StatCardB({ token: "full", ...SAMPLE_STAT_CARD });
    const stacked = StatCardB({ token: "stacked", ...SAMPLE_STAT_CARD });
    const minimal = StatCardB({ token: "minimal", ...SAMPLE_STAT_CARD });

    expect(hasDescendantWithProp(full, "data-stat-updated")).toBe(true);
    expect(hasDescendantWithProp(stacked, "data-stat-updated")).toBe(false);
    expect(hasDescendantWithProp(stacked, "data-stat-delta")).toBe(true);
    expect(hasDescendantWithProp(minimal, "data-stat-delta")).toBe(false);
    expect(hasDescendantWithProp(minimal, "data-stat-updated")).toBe(false);
  });
});
