// TrackerCard content contract (03-Shape.md "Presentation sets are content
// contracts": Table contract, ordered fields, each with a role and a
// priority). A board/table item is its own content shape, not a reuse of
// InboxCard.contract.ts or StatCard.contract.ts, same self-contained
// precedent both of those files already established for a new component:
// src/components must never depend on src/apps (this file has no import
// from src/apps/tracker/data.ts, even though that module's TrackerItem
// shares three of these four field names) or on another component's
// contract file.

export type TrackerCardFieldRole = "identifier" | "status" | "assignee" | "measure";

export type TrackerCardPriority = "p1" | "p2" | "p3";

export interface TrackerCardFieldSpec {
  role: TrackerCardFieldRole;
  priority: TrackerCardPriority;
}

// Field set + roles/priority, authored once (03-Shape.md "Degradation
// ladders": "~5 lines, per instance"). This states what the fields ARE;
// which fields survive at which ladder step is TrackerCard.presentations.ts's
// job, never duplicated here.
export const TRACKER_CARD_FIELDS: Record<keyof TrackerCardProps, TrackerCardFieldSpec> = {
  title: { role: "identifier", priority: "p1" },
  status: { role: "status", priority: "p1" },
  assignee: { role: "assignee", priority: "p2" },
  points: { role: "measure", priority: "p3" },
};

export type TrackerCardStatus = "todo" | "in-progress" | "done";

export interface TrackerCardProps {
  title: string;
  status: TrackerCardStatus;
  assignee: string;
  points: number;
}

// Ladder presentation names, the shared vocabulary TrackerCard.presentations.ts
// declares against. Same three bands and thresholds as InboxCard/StatCard's
// ladder (full >= 30em, stacked 18em-30em, minimal < 18em): this is the
// project's one shared band vocabulary (03-Shape.md "Size token
// vocabulary"), not a new token introduced by this component.
export type TrackerCardPresentation = "full" | "stacked" | "minimal";

// One canonical sample record, reused by the gallery/CT mount and by unit
// tests, so every band is proven against identical content.
export const SAMPLE_TRACKER_CARD: TrackerCardProps = {
  title: "Resolver: contradictory declaration semantics",
  status: "in-progress",
  assignee: "Priya Natarajan",
  points: 5,
};
