// notes/list (04-Pages-and-Resolver.md, APP-2 page list). Two regions:
// `list` (the note list) and `preview` (the selected note's read-only
// detail), two-pane capable like mail/inbox (02-Allocation.md
// twoPaneCapable veto): at two-pane, `list` and `preview` render side by
// side, both fed by one shared `selectedId` state owned here.
//
// At single-pane, resolvePage drops the `preview` region entirely
// (PageDeclaration's own twoPaneIntent mechanism), so this page swaps the
// `list` region's own content to the preview in place when a note is
// selected, rather than navigating to a separate page (contrast
// mail/inbox, which navigates to the standalone mail/message page
// instead: two different, both legitimate, per-app content-routing
// choices, neither authored by the resolver). That in-place swap reads
// `twoPaneCapable` off the shell's own published size-class signal
// (useSizeClasses, the exact hook PageHost itself already calls
// internally to run resolvePage) purely to decide WHICH CONTENT one
// already-visible region shows. It is never used to decide whether a
// region exists or its render order: that stays exclusively resolvePage's
// output (04-Pages-and-Resolver.md "Resolver output is the sole source of
// region visibility and order"). Zero breakpoints or media queries are
// authored in this file; ZERO layout arrangement logic lives here at all.

import { useState, type ReactElement } from "react";
import { PageHost, type PageRegionRenderers } from "../../shell/PageHost";
import { useSizeClasses } from "../../shell/useSizeClasses";
import type { PageDeclaration } from "../../resolver";
import { NoteCard } from "../../components/note-card";
import { NOTES, type Note } from "./data";
import "./notesListPage.css";

export const NOTES_LIST_PAGE: PageDeclaration = {
  page: "notes/list",
  regions: [
    { role: "list", priority: 1 },
    { role: "preview", priority: 2 },
  ],
  twoPaneIntent: { primary: "list", secondary: "preview" },
};

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function NoteListItems({
  notes,
  selectedId,
  onSelect,
}: {
  notes: readonly Note[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}): ReactElement {
  return (
    <div data-note-list>
      {notes.map((note) => (
        <button
          key={note.id}
          type="button"
          data-note-list-item
          data-selected={note.id === selectedId ? "true" : "false"}
          onClick={() => onSelect(note.id)}
        >
          {/* No `token` prop: this instance measures its own box via
              useContainerToken, same uncontrolled path InboxCard/StatCard
              take in real (non-gallery) usage. */}
          <NoteCard title={note.title} snippet={note.snippet} date={formatDate(note.date)} />
        </button>
      ))}
    </div>
  );
}

function NotePreview({ note }: { note: Note | null }): ReactElement {
  if (!note) {
    return (
      <div data-note-preview data-note-preview-empty>
        Select a note to preview it.
      </div>
    );
  }
  return (
    <article data-note-preview>
      <h2 data-note-preview-title>{note.title}</h2>
      <time data-note-preview-date dateTime={note.date}>
        {formatDate(note.date)}
      </time>
      <p data-note-preview-body>{note.body}</p>
    </article>
  );
}

export function NotesListPage(): ReactElement {
  const { twoPaneCapable } = useSizeClasses();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedNote = NOTES.find((note) => note.id === selectedId) ?? null;

  const regions: PageRegionRenderers = {
    list: () =>
      !twoPaneCapable && selectedNote ? (
        <div data-note-list-inplace-preview>
          <button
            type="button"
            data-note-preview-back
            onClick={() => setSelectedId(null)}
          >
            Back to notes
          </button>
          <NotePreview note={selectedNote} />
        </div>
      ) : (
        <NoteListItems notes={NOTES} selectedId={selectedId} onSelect={setSelectedId} />
      ),
    preview: () => <NotePreview note={selectedNote} />,
  };

  return (
    <div data-notes-list-page>
      <PageHost declaration={NOTES_LIST_PAGE} regions={regions} />
    </div>
  );
}

export default NotesListPage;
