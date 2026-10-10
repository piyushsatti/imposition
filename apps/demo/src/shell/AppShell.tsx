import type { ReactElement } from "react";
import { ImpositionShell, useSizeClasses, type ShellDestination } from "imposition/react";

const NAV_DESTINATIONS: readonly ShellDestination[] = [
  { id: "home", label: "Home", href: "#/" },
  { id: "workbench", label: "Workbench", href: "#/workbench" },
  { id: "mail", label: "Mail", href: "#/mail/inbox" },
  { id: "notes", label: "Notes", href: "#/notes/list" },
  { id: "tracker-board", label: "Tracker", href: "#/tracker/board" },
];

export function AppShell(): ReactElement {
  const { twoPaneCapable } = useSizeClasses();

  return (
    <ImpositionShell destinations={NAV_DESTINATIONS}>
      <div data-pane="list">List</div>
      {twoPaneCapable ? <div data-pane="detail">Detail</div> : null}
    </ImpositionShell>
  );
}
