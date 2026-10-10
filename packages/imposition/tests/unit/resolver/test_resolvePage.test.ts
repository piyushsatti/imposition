import { describe, expect, it } from "vitest";
import { classify, navPatternFor, type SizeClasses } from "../../../src/core/classify";
import { resolvePage, type PageDeclaration } from "../../../src/core";

// The six size-class combinations classify() can actually produce
// (widthClass: compact|medium|expanded x heightClass: compact|regular),
// each pinned to a real classify() call rather than a hand-typed object,
// so this suite consumes SizeClasses exactly as the classifier produces
// it and can never drift from its own invariant
// (twoPaneCapable = widthClass === "expanded" && heightClass !== "compact").
// Boundary inputs reuse the same anchor viewports as test_classify.test.ts.
const SIZE_CLASSES: readonly (readonly [string, SizeClasses])[] = [
  ["compact width, regular height", classify(599, 800, 16)],
  ["medium width, regular height", classify(700, 800, 16)],
  ["expanded width, regular height", classify(840, 800, 16)],
  ["compact width, compact height", classify(599, 400, 16)],
  ["medium width, compact height", classify(700, 400, 16)],
  ["expanded width, compact height (landscape phone, height veto)", classify(852, 393, 16)],
];

const MAIL_INBOX: PageDeclaration = {
  page: "mail/inbox",
  regions: [
    { role: "list", priority: 1 },
    { role: "detail", priority: 2 },
  ],
  twoPaneIntent: { primary: "list", secondary: "detail" },
};

const TRACKER_BOARD: PageDeclaration = {
  page: "tracker/board",
  regions: [
    { role: "summary", priority: 1 },
    { role: "board", priority: 2 },
  ],
};

function regionByRole(plan: ReturnType<typeof resolvePage>, role: string) {
  const region = plan.regions.find((r) => r.role === role);
  if (!region) throw new Error(`test fixture bug: no region "${role}" in plan`);
  return region;
}

describe("resolvePage: pure function contract", () => {
  it("is deterministic: same declaration and sizeClasses produce a deep-equal plan", () => {
    const sizeClasses = classify(840, 800, 16);
    const first = resolvePage(MAIL_INBOX, sizeClasses);
    const second = resolvePage(MAIL_INBOX, sizeClasses);
    expect(second).toEqual(first);
  });

  it("never mutates the declaration it is given", () => {
    const sizeClasses = classify(840, 800, 16);
    const before = JSON.stringify(MAIL_INBOX);
    resolvePage(MAIL_INBOX, sizeClasses);
    expect(JSON.stringify(MAIL_INBOX)).toBe(before);
  });
});

describe("resolvePage: twoPaneIntent, every classify()-reachable size class", () => {
  it.each(SIZE_CLASSES)("%s", (_label, sizeClasses) => {
    const plan = resolvePage(MAIL_INBOX, sizeClasses);

    // Nav pattern is passed through from the shell's own mapping, never
    // re-derived: assert it matches the single source of truth directly.
    expect(plan.navPattern).toBe(navPatternFor(sizeClasses.widthClass, sizeClasses.heightClass));

    if (sizeClasses.twoPaneCapable) {
      expect(plan.arrangement).toBe("two-pane");
      expect(regionByRole(plan, "list").visible).toBe(true);
      expect(regionByRole(plan, "detail").visible).toBe(true);
    } else {
      expect(plan.arrangement).toBe("single-pane");
      expect(regionByRole(plan, "list").visible).toBe(true);
      expect(regionByRole(plan, "detail").visible).toBe(false);
    }

    // priority 1 ("list") always ranks ahead of priority 2 ("detail"),
    // regardless of visibility, regardless of size class.
    expect(regionByRole(plan, "list").order).toBeLessThan(regionByRole(plan, "detail").order);
  });
});

describe("resolvePage: a page with no twoPaneIntent is never gated by twoPaneCapable", () => {
  it.each(SIZE_CLASSES)("%s", (_label, sizeClasses) => {
    const plan = resolvePage(TRACKER_BOARD, sizeClasses);

    expect(plan.arrangement).toBe("single-pane");
    expect(regionByRole(plan, "summary").visible).toBe(true);
    expect(regionByRole(plan, "board").visible).toBe(true);
  });
});

describe("resolvePage: degenerate declarations", () => {
  const sizeClasses = classify(840, 800, 16); // twoPaneCapable, so the
  // gating case is exercised too, not just the trivially-safe compact case.

  it("zero regions resolves to an empty, non-throwing plan", () => {
    const declaration: PageDeclaration = { page: "empty", regions: [] };
    const plan = resolvePage(declaration, sizeClasses);
    expect(plan.regions).toEqual([]);
    expect(plan.page).toBe("empty");
    expect(plan.arrangement).toBe("single-pane");
  });

  it("one region is always visible, order 0, single-pane even when twoPaneCapable", () => {
    const declaration: PageDeclaration = {
      page: "mail/message",
      regions: [{ role: "detail", priority: 1 }],
    };
    const plan = resolvePage(declaration, sizeClasses);
    expect(plan.arrangement).toBe("single-pane");
    expect(plan.regions).toEqual([{ role: "detail", visible: true, order: 0 }]);
  });

  it("priority ties break by declaration order, deterministically", () => {
    const declaration: PageDeclaration = {
      page: "tied",
      regions: [
        { role: "a", priority: 1 },
        { role: "b", priority: 1 },
        { role: "c", priority: 1 },
      ],
    };
    const plan = resolvePage(declaration, sizeClasses);
    expect(plan.regions.map((r) => r.role)).toEqual(["a", "b", "c"]);
    expect(plan.regions.map((r) => r.order)).toEqual([0, 1, 2]);
    // Re-running never reorders a tie nondeterministically.
    expect(resolvePage(declaration, sizeClasses).regions.map((r) => r.role)).toEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("twoPaneIntent at 390x844 hides secondary (phone single-pane)", () => {
    const declaration: PageDeclaration = {
      page: "fixture/master-detail",
      regions: [
        { role: "primary", priority: 1 },
        { role: "secondary", priority: 2 },
      ],
      twoPaneIntent: { primary: "primary", secondary: "secondary" },
    };
    const phone = classify(390, 844, 16);
    const plan = resolvePage(declaration, phone);
    expect(plan.arrangement).toBe("single-pane");
    expect(plan.regions.find((r) => r.role === "secondary")?.visible).toBe(false);
    expect(plan.regions.find((r) => r.role === "primary")?.visible).toBe(true);
  });

  it("a twoPaneIntent naming a role absent from regions hides nothing, still total", () => {
    const declaration: PageDeclaration = {
      page: "malformed",
      regions: [{ role: "only", priority: 1 }],
      twoPaneIntent: { primary: "only", secondary: "does-not-exist" },
    };
    const notTwoPaneCapable = classify(599, 800, 16);
    const plan = resolvePage(declaration, notTwoPaneCapable);
    expect(plan.regions).toEqual([{ role: "only", visible: true, order: 0 }]);
  });
});
