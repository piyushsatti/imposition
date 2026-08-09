// Public surface of the StatCard component. A consumer imports from here,
// never reaches into ./StatCard.tsx, ./StatCard.presentations.ts, or
// ./StatCard.contract.ts directly, so this file is the one place the
// surface is reviewed when it changes (same convention as src/shape/index.ts).

export { StatCard, type StatCardComponentProps } from "./StatCard";
export {
  STAT_CARD_BANDS,
  STAT_CARD_PRESENTATIONS,
  type StatCardField,
  type StatCardFieldPlacement,
  type StatCardLayout,
  type StatCardPresentationDeclaration,
  type StatCardSpacing,
} from "./StatCard.presentations";
export {
  SAMPLE_STAT_CARD,
  STAT_CARD_FIELDS,
  type StatCardFieldRole,
  type StatCardFieldSpec,
  type StatCardPresentation,
  type StatCardPriority,
  type StatCardProps,
  type StatCardTrend,
} from "./StatCard.contract";
