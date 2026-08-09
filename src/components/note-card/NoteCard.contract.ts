// NoteCard content contract (03-Shape.md "Presentation sets are content
// contracts": Table contract, ordered fields, each with a role and a
// priority). notes/list's list-row content shape: title, snippet, date,
// the same three-field-row shape as InboxCard's subject/preview/timestamp,
// but its own contract file, not a reuse of InboxCard.contract.ts, same
// self-contained precedent StatCard.contract.ts already established for a
// second component.

export type NoteCardFieldRole = "identifier" | "preview" | "timestamp";

export type NoteCardPriority = "p1" | "p2" | "p3";

export interface NoteCardFieldSpec {
  role: NoteCardFieldRole;
  priority: NoteCardPriority;
}

// Field set + roles/priority, authored once (03-Shape.md "Degradation
// ladders": "~5 lines, per instance"). This states what the fields ARE;
// which fields survive at which ladder step is NoteCard.presentations.ts's
// job, never duplicated here.
export const NOTE_CARD_FIELDS: Record<keyof NoteCardProps, NoteCardFieldSpec> = {
  title: { role: "identifier", priority: "p1" },
  snippet: { role: "preview", priority: "p2" },
  date: { role: "timestamp", priority: "p3" },
};

export interface NoteCardProps {
  title: string;
  snippet: string;
  date: string;
}

// Ladder presentation names, the shared vocabulary NoteCard.presentations.ts
// declares against. Bands: full >= 30em, stacked 18em-30em, minimal <
// 18em, same thresholds as InboxCard's and StatCard's ladders (house
// convention for this reference app's three-field-row components).
export type NoteCardPresentation = "full" | "stacked" | "minimal";

// One canonical sample record, reused by the gallery/CT mount and by unit
// tests, so every band is proven against identical content.
export const SAMPLE_NOTE_CARD: NoteCardProps = {
  title: "Sprint retro notes",
  snippet: "Velocity held steady; onboarding docs still the top blocker.",
  date: "2026-08-04",
};
