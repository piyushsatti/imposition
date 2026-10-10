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
import { ChartPanel, SAMPLE_CHART_PANEL } from "../components/chart-panel";
import { InboxCard, SAMPLE_INBOX_CARD } from "../components/inbox-card";
import { MessageView, SAMPLE_MESSAGE_VIEW } from "../components/message-view";
import { NoteCard, SAMPLE_NOTE_CARD } from "../components/note-card";
import { ProductCard, SAMPLE_PRODUCT_CARD } from "../components/product-card";
import { SAMPLE_STAT_CARD, StatCard } from "../components/stat-card";
import { SAMPLE_TRACKER_CARD, TrackerCard } from "../components/tracker-card";
import type { GalleryPresentationToken } from "./registry";

/** Generic over its own Token, defaulted to registry.ts's
 * GalleryPresentationToken (the literal union every component's own
 * Presentation alias, e.g. InboxCardPresentation, already resolves to
 * structurally). Each entry below infers its `token` parameter from this
 * default, so it is `"full" | "stacked" | "minimal"`, not `string`;
 * TypeScript checks `createElement(InboxCard, { token, ... })` against
 * InboxCard's actual `token?: InboxCardPresentation` prop, and the two
 * types line up because they are structurally identical, so no cast is
 * needed there. None is needed at gallery.tsx's call site either:
 * registry.ts's GalleryEntry now types `bands[].token` as this same
 * GalleryPresentationToken end to end. */
export type GalleryMount<Token extends string = GalleryPresentationToken> = (token: Token) => ReactElement;

/** Keyed by GalleryEntry.name (registry.ts); gallery.tsx looks up its
 * renderer here for each entry it iterates. `token` only ever arrives here
 * as one of that same entry's own `bands[].token` values (gallery.tsx
 * drives every call from `entry.bands`, never a caller-supplied string),
 * and now that both sides carry the same concrete Token type end to end,
 * TypeScript proves it rather than a cast asserting it. */
export const GALLERY_MOUNTS: Readonly<Record<string, GalleryMount>> = {
  "inbox-card": (token) => createElement(InboxCard, { token, ...SAMPLE_INBOX_CARD }),
  "stat-card": (token) => createElement(StatCard, { token, ...SAMPLE_STAT_CARD }),
  "note-card": (token) => createElement(NoteCard, { token, ...SAMPLE_NOTE_CARD }),
  "message-view": (token) => createElement(MessageView, { token, ...SAMPLE_MESSAGE_VIEW }),
  "tracker-card": (token) => createElement(TrackerCard, { token, ...SAMPLE_TRACKER_CARD }),
  "chart-panel": (token) => createElement(ChartPanel, { token, ...SAMPLE_CHART_PANEL }),
  "product-card": (token) => createElement(ProductCard, { token, ...SAMPLE_PRODUCT_CARD }),
};
