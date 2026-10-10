// Static demo data for the tracker reference app (APP-2: tracker/board,
// tracker/table). Pure data plus two pure derivation helpers
// (groupByStatus, summaryStats): no rendering and no layout decision lives
// here (build task: "ZERO layout logic in the app"; arrangement comes from
// the resolver plan, component shape from container tokens). Both pages
// import this module's exports directly; nothing here is exported through
// a component index because it is app data, not a component surface, same
// boundary as src/components never depending on src/apps.

import type { TrackerCardStatus } from "../../components/tracker-card";

export interface TrackerItem {
  readonly id: string;
  readonly title: string;
  readonly status: TrackerCardStatus;
  readonly assignee: string;
  readonly points: number;
}

// Declared once, in board-column order: TrackerCard.contract.ts's
// TrackerCardStatus union is the type-level source of truth, this array is
// the one place its render order is authored.
export const TRACKER_STATUSES: readonly TrackerCardStatus[] = ["todo", "in-progress", "done"];

export const TRACKER_STATUS_LABELS: Record<TrackerCardStatus, string> = {
  todo: "To do",
  "in-progress": "In progress",
  done: "Done",
};

export const TRACKER_ITEMS: readonly TrackerItem[] = [
  {
    id: "T-101",
    title: "Resolver: contradictory declaration semantics",
    status: "todo",
    assignee: "Priya Natarajan",
    points: 5,
  },
  {
    id: "T-102",
    title: "Board column virtualization spike",
    status: "todo",
    assignee: "Marcus Webb",
    points: 3,
  },
  {
    id: "T-103",
    title: "Gallery contact sheet index polish",
    status: "in-progress",
    assignee: "Priya Natarajan",
    points: 2,
  },
  {
    id: "T-104",
    title: "TrackerCard degradation ladder",
    status: "in-progress",
    assignee: "Sana Iqbal",
    points: 5,
  },
  {
    id: "T-105",
    title: "PageHost boundary CT coverage",
    status: "in-progress",
    assignee: "Marcus Webb",
    points: 3,
  },
  {
    id: "T-106",
    title: "Shell height-veto regression test",
    status: "done",
    assignee: "Sana Iqbal",
    points: 2,
  },
  {
    id: "T-107",
    title: "Gallery gate wiring",
    status: "done",
    assignee: "Priya Natarajan",
    points: 1,
  },
  {
    id: "T-108",
    title: "useContainerToken flash mitigation",
    status: "done",
    assignee: "Marcus Webb",
    points: 8,
  },
];

/**
 * Groups `items` by status, one bucket per TRACKER_STATUSES entry, in that
 * order, empty buckets included so a status with zero items still renders
 * as an empty column, not a missing one. Pure: same input always returns
 * the same grouping, no DOM, no rendering, unit-testable without a
 * renderer (tests/unit/apps/tracker.test.ts).
 */
export function groupByStatus(
  items: readonly TrackerItem[],
): ReadonlyMap<TrackerCardStatus, readonly TrackerItem[]> {
  const grouped = new Map<TrackerCardStatus, TrackerItem[]>(
    TRACKER_STATUSES.map((status) => [status, []]),
  );
  for (const item of items) {
    const bucket = grouped.get(item.status);
    if (bucket) bucket.push(item);
  }
  return grouped;
}

export interface TrackerSummaryStat {
  readonly label: string;
  readonly value: string;
  readonly trend: "up" | "down" | "flat";
  readonly delta: string;
}

/**
 * Derives the StatCard summary strip's four stats from an item list. Pure
 * arithmetic over TrackerItem[]; trend/delta are demo-static framing text,
 * not computed against a prior period, since no history exists in this
 * static fixture.
 */
export function summaryStats(items: readonly TrackerItem[]): readonly TrackerSummaryStat[] {
  const total = items.length;
  const inProgress = items.filter((item) => item.status === "in-progress").length;
  const done = items.filter((item) => item.status === "done").length;
  const totalPoints = items.reduce((sum, item) => sum + item.points, 0);

  return [
    { label: "Total items", value: String(total), trend: "flat", delta: "this sprint" },
    { label: "In progress", value: String(inProgress), trend: "up", delta: `${inProgress}/${total}` },
    { label: "Done", value: String(done), trend: "up", delta: `${done}/${total}` },
    { label: "Total points", value: String(totalPoints), trend: "flat", delta: "committed" },
  ];
}
