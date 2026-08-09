// Public surface of the InboxCard component. A consumer imports from here,
// never reaches into ./InboxCard.tsx, ./InboxCard.presentations.ts, or
// ./InboxCard.contract.ts directly, so this file is the one place the
// surface is reviewed when it changes (same convention as src/shape/index.ts).

export { InboxCard, type InboxCardComponentProps } from "./InboxCard";
export {
  INBOX_CARD_BANDS,
  INBOX_CARD_PRESENTATIONS,
  type InboxCardField,
  type InboxCardFieldPlacement,
  type InboxCardLayout,
  type InboxCardPresentationDeclaration,
  type InboxCardSpacing,
} from "./InboxCard.presentations";
export {
  INBOX_CARD_FIELDS,
  SAMPLE_INBOX_CARD,
  type InboxCardFieldRole,
  type InboxCardFieldSpec,
  type InboxCardPresentation,
  type InboxCardPriority,
  type InboxCardProps,
  type InboxCardStatus,
} from "./InboxCard.contract";
