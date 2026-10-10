// Authoring probe (arm B): a second demo component, StatCardB, same
// mechanism as InboxCardB.tsx (token prop bypasses ResizeObserver
// measurement) and the same three-step ladder from CRITERIA.md's shared
// "Shared demo component" section (full >= 30em, stacked 18em-30em,
// minimal < 18em). Self-contained under arm-b/probe/: this probe does not
// import shared/InboxCard.contract.ts, it declares its own content
// contract for a stat tile (label/value/delta/trend/updatedAt) instead of
// reusing the inbox-row contract, since a stat tile is a different content
// shape (single measure plus its trend, not a list row).

export type StatCardPresentation = "full" | "stacked" | "minimal";

export interface StatCardProps {
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down" | "flat";
  updatedAt: string;
}

export const SAMPLE_STAT_CARD: StatCardProps = {
  label: "Active sessions",
  value: "1,204",
  delta: "+8.2%",
  trend: "up",
  updatedAt: "2026-08-09T09:00:00Z",
};
