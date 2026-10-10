import type { ReactElement } from "react";
import type { PageDeclaration } from "imposition";
import {
  ImpositionShell,
  PageHost,
  type PageRegionRenderers,
  type ShellDestination,
} from "imposition/react";

const DESTINATIONS: readonly ShellDestination[] = [
  { id: "home", label: "Home", href: "#/" },
  { id: "inbox", label: "Inbox", href: "#/inbox" },
  { id: "tasks", label: "Tasks", href: "#/tasks" },
  { id: "notes", label: "Notes", href: "#/notes" },
  { id: "settings", label: "Settings", href: "#/settings" },
];

const FIXTURE_PAGE: PageDeclaration = {
  page: "fixture/master-detail",
  regions: [
    { role: "primary", priority: 1 },
    { role: "secondary", priority: 2 },
  ],
  twoPaneIntent: { primary: "primary", secondary: "secondary" },
};

const REGIONS: PageRegionRenderers = {
  primary: () => (
    <div data-fixture-region="primary">
      <h1>Primary</h1>
      <p>Fixture primary region for phone acceptance tests.</p>
    </div>
  ),
  secondary: () => (
    <div data-fixture-region="secondary">
      <h2>Secondary</h2>
      <p>Hidden on compact phone width when twoPaneIntent yields.</p>
    </div>
  ),
};

export function App(): ReactElement {
  return (
    <ImpositionShell destinations={DESTINATIONS} currentId="home">
      <PageHost declaration={FIXTURE_PAGE} regions={REGIONS} />
      <div data-fixture-tall-spacer aria-hidden="true">
        {Array.from({ length: 40 }, (_, i) => (
          <p key={i}>Scroll filler block {i + 1}</p>
        ))}
      </div>
    </ImpositionShell>
  );
}
