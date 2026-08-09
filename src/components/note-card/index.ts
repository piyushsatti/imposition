// Public surface of the NoteCard component. A consumer imports from here,
// never reaches into ./NoteCard.tsx, ./NoteCard.presentations.ts, or
// ./NoteCard.contract.ts directly, so this file is the one place the
// surface is reviewed when it changes (same convention as
// src/components/inbox-card/index.ts and src/components/stat-card/index.ts).

export { NoteCard, type NoteCardComponentProps } from "./NoteCard";
export {
  NOTE_CARD_BANDS,
  NOTE_CARD_PRESENTATIONS,
  type NoteCardField,
  type NoteCardFieldPlacement,
  type NoteCardLayout,
  type NoteCardPresentationDeclaration,
  type NoteCardSpacing,
} from "./NoteCard.presentations";
export {
  NOTE_CARD_FIELDS,
  SAMPLE_NOTE_CARD,
  type NoteCardFieldRole,
  type NoteCardFieldSpec,
  type NoteCardPresentation,
  type NoteCardPriority,
  type NoteCardProps,
} from "./NoteCard.contract";
