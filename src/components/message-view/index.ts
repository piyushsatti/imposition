// Public surface of the MessageView component. A consumer imports from
// here, never reaches into ./MessageView.tsx, ./MessageView.presentations.ts,
// or ./MessageView.contract.ts directly, same convention as
// src/components/inbox-card/index.ts and src/components/stat-card/index.ts.

export { MessageView, type MessageViewComponentProps } from "./MessageView";
export {
  MESSAGE_VIEW_BANDS,
  MESSAGE_VIEW_PRESENTATIONS,
  type MessageViewField,
  type MessageViewFieldPlacement,
  type MessageViewLayout,
  type MessageViewPresentationDeclaration,
  type MessageViewSpacing,
} from "./MessageView.presentations";
export {
  MESSAGE_VIEW_FIELDS,
  SAMPLE_MESSAGE_VIEW,
  type MessageViewFieldRole,
  type MessageViewFieldSpec,
  type MessageViewPresentation,
  type MessageViewPriority,
  type MessageViewProps,
} from "./MessageView.contract";
