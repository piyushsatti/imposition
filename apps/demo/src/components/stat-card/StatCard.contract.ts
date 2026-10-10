// StatCard content contract (03-Shape.md "Presentation sets are content
// contracts": Table contract, ordered fields, each with a role and a
// priority). A stat tile is a different content shape from InboxCard's
// list row (a single measure plus its trend, not an ordered record), so
// this is its own contract, not a reuse of InboxCard.contract.ts, same
// self-contained precedent src/prototypes/shape1/arm-b/probe/
// StatCard.contract.ts already established for a second demo component.

export type StatCardFieldRole = "label" | "value" | "trend" | "delta";

export type StatCardPriority = "p1" | "p2" | "p3";

export interface StatCardFieldSpec {
  role: StatCardFieldRole;
  priority: StatCardPriority;
}

// Field set + roles/priority, authored once. This states what the fields
// ARE; which fields survive at which ladder step is
// StatCard.presentations.ts's job, never duplicated here.
export const STAT_CARD_FIELDS: Record<keyof StatCardProps, StatCardFieldSpec> = {
  label: { role: "label", priority: "p1" },
  value: { role: "value", priority: "p1" },
  trend: { role: "trend", priority: "p2" },
  delta: { role: "delta", priority: "p3" },
};

export type StatCardTrend = "up" | "down" | "flat";

export interface StatCardProps {
  label: string;
  value: string;
  trend: StatCardTrend;
  delta: string;
}

// Ladder presentation names, the shared vocabulary StatCard.presentations.ts
// declares against. Same three bands and thresholds as InboxCard's ladder
// (full >= 30em, stacked 18em-30em, minimal < 18em), per the build task's
// "same bands 18em/30em" instruction.
export type StatCardPresentation = "full" | "stacked" | "minimal";

// One canonical sample record, reused by the gallery/CT mount and by unit
// tests, so every band is proven against identical content.
export const SAMPLE_STAT_CARD: StatCardProps = {
  label: "Active sessions",
  value: "1,204",
  trend: "up",
  delta: "+8.2%",
};
