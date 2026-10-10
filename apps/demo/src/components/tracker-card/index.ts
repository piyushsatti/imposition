// Public surface of the TrackerCard component. A consumer imports from
// here, never reaches into ./TrackerCard.tsx, ./TrackerCard.presentations.ts,
// or ./TrackerCard.contract.ts directly, so this file is the one place the
// surface is reviewed when it changes (same convention as
// src/components/inbox-card/index.ts and src/components/stat-card/index.ts).

export { TrackerCard, type TrackerCardComponentProps } from "./TrackerCard";
export {
  TRACKER_CARD_BANDS,
  TRACKER_CARD_PRESENTATIONS,
  type TrackerCardField,
  type TrackerCardFieldPlacement,
  type TrackerCardLayout,
  type TrackerCardPresentationDeclaration,
  type TrackerCardSpacing,
} from "./TrackerCard.presentations";
export {
  SAMPLE_TRACKER_CARD,
  TRACKER_CARD_FIELDS,
  type TrackerCardFieldRole,
  type TrackerCardFieldSpec,
  type TrackerCardPresentation,
  type TrackerCardPriority,
  type TrackerCardProps,
  type TrackerCardStatus,
} from "./TrackerCard.contract";
