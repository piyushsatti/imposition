// Browser-only companion to registry.ts: one mount function per
// GALLERY_ENTRIES entry, keyed by the entry's own `name`. Split out of
// registry.ts specifically so that file can stay CSS-import-free (see its
// header comment); this file imports InboxCard/StatCard through their
// public index.ts exactly as any other consumer would, because its one
// consumer, gallery.tsx, only ever runs through Vite's browser pipeline,
// which resolves the components' `.css` side-effect imports without
// issue. Never imported by tests/ct/gallery.spec.ts or any other Node-side
// module.
//
// Every mount call is controlled (the `token` prop): the gallery's job is
// to show what one declared presentation looks like, not to re-prove
// useContainerToken's boundary math (tests/ct/components.spec.ts already
// owns that).

import { createElement, type ReactElement } from "react";
import {
  InboxCard,
  SAMPLE_INBOX_CARD,
  type InboxCardPresentation,
} from "../components/inbox-card";
import {
  MessageView,
  SAMPLE_MESSAGE_VIEW,
  type MessageViewPresentation,
} from "../components/message-view";
import {
  NoteCard,
  SAMPLE_NOTE_CARD,
  type NoteCardPresentation,
} from "../components/note-card";
import {
  SAMPLE_STAT_CARD,
  StatCard,
  type StatCardPresentation,
} from "../components/stat-card";
import {
  SAMPLE_TRACKER_CARD,
  TrackerCard,
  type TrackerCardPresentation,
} from "../components/tracker-card";

export type GalleryMount = (token: string) => ReactElement;

/** Keyed by GalleryEntry.name (registry.ts); gallery.tsx looks up its
 * renderer here for each entry it iterates. Casts inside each mount are
 * safe, not a widening escape hatch: `token` only ever arrives here as one
 * of that same entry's own `bands[].token` values (gallery.tsx drives every
 * call from `entry.bands`, never a caller-supplied string), so it is
 * always a valid presentation despite this map's type-erased
 * `(token: string) => ReactElement` signature. */
export const GALLERY_MOUNTS: Readonly<Record<string, GalleryMount>> = {
  "inbox-card": (token) =>
    createElement(InboxCard, {
      token: token as InboxCardPresentation,
      ...SAMPLE_INBOX_CARD,
    }),
  "stat-card": (token) =>
    createElement(StatCard, {
      token: token as StatCardPresentation,
      ...SAMPLE_STAT_CARD,
    }),
  "note-card": (token) =>
    createElement(NoteCard, {
      token: token as NoteCardPresentation,
      ...SAMPLE_NOTE_CARD,
    }),
  "message-view": (token) =>
    createElement(MessageView, {
      token: token as MessageViewPresentation,
      ...SAMPLE_MESSAGE_VIEW,
    }),
  "tracker-card": (token) =>
    createElement(TrackerCard, {
      token: token as TrackerCardPresentation,
      ...SAMPLE_TRACKER_CARD,
    }),
};
