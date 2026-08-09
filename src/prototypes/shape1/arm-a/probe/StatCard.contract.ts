// Content contract for StatCardA (AGENT-1 authoring probe, arm A). Modeled
// on ../../shared/InboxCard.contract.ts's field-role/priority pattern
// (03-Shape.md "Presentation sets are content contracts": ordered fields,
// each with a role and a priority), scoped locally under probe/ because
// this is a single-arm authoring exercise, not a two-arm shared demo
// component like InboxCard.

export type StatCardFieldRole = "identifier" | "measure" | "status";

export type StatCardPriority = "p1" | "p2" | "p3";

export interface StatCardFieldSpec {
  role: StatCardFieldRole;
  priority: StatCardPriority;
}

export type StatCardTrendDirection = "up" | "down" | "flat";

export interface StatCardTrend {
  direction: StatCardTrendDirection;
  delta: string;
}

export interface StatCardProps {
  label: string;
  value: string;
  trend: StatCardTrend;
}

// Field set + roles/priority, authored once (03-Shape.md "Degradation
// ladders": "~5 lines, per instance"). This states what the fields ARE;
// which fields survive at which ladder step is StatCardA's own CSS
// (statcard-a.css), never duplicated here.
export const STAT_CARD_FIELDS: Record<keyof StatCardProps, StatCardFieldSpec> = {
  value: { role: "measure", priority: "p1" },
  label: { role: "identifier", priority: "p1" },
  trend: { role: "status", priority: "p2" },
};

// One canonical sample record, reused by the gallery and the CT test, so
// every ladder step is proven against identical content.
export const SAMPLE_STAT_CARD: StatCardProps = {
  label: "Monthly active users",
  value: "48,213",
  trend: { direction: "up", delta: "+4.2%" },
};
