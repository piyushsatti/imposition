// src/apps/tracker/data.ts: the tracker demo app's two pure derivation
// helpers, groupByStatus and summaryStats. No rendering, no DOM: this is
// the pure-logic half of the app's own tests, the CT half
// (tests/ct/apps/tracker.spec.ts) proves the same data reaches the real
// page through PageHost.

import { describe, expect, it } from "vitest";
import {
  TRACKER_ITEMS,
  TRACKER_STATUSES,
  groupByStatus,
  summaryStats,
} from "../../../src/apps/tracker/data";

describe("tracker app data: groupByStatus", () => {
  it("returns one bucket per declared status, in TRACKER_STATUSES order", () => {
    const grouped = groupByStatus(TRACKER_ITEMS);
    expect([...grouped.keys()]).toEqual([...TRACKER_STATUSES]);
  });

  it("every item lands in the bucket matching its own status", () => {
    const grouped = groupByStatus(TRACKER_ITEMS);
    for (const status of TRACKER_STATUSES) {
      for (const item of grouped.get(status) ?? []) {
        expect(item.status).toBe(status);
      }
    }
  });

  it("bucket sizes sum to the input length", () => {
    const grouped = groupByStatus(TRACKER_ITEMS);
    const total = [...grouped.values()].reduce((sum, items) => sum + items.length, 0);
    expect(total).toBe(TRACKER_ITEMS.length);
  });

  it("a status with no items still returns an empty bucket, not a missing key", () => {
    const grouped = groupByStatus([]);
    for (const status of TRACKER_STATUSES) {
      expect(grouped.get(status)).toEqual([]);
    }
  });

  it("never mutates the input array", () => {
    const before = JSON.stringify(TRACKER_ITEMS);
    groupByStatus(TRACKER_ITEMS);
    expect(JSON.stringify(TRACKER_ITEMS)).toBe(before);
  });
});

describe("tracker app data: summaryStats", () => {
  it("derives four stats: total, in-progress, done, total points, in that order", () => {
    const stats = summaryStats(TRACKER_ITEMS);
    expect(stats).toHaveLength(4);
    expect(stats.map((s) => s.label)).toEqual([
      "Total items",
      "In progress",
      "Done",
      "Total points",
    ]);
  });

  it("total items equals the input length", () => {
    const stats = summaryStats(TRACKER_ITEMS);
    expect(stats[0]?.value).toBe(String(TRACKER_ITEMS.length));
  });

  it("in-progress and done counts match a direct filter over the same data", () => {
    const stats = summaryStats(TRACKER_ITEMS);
    const inProgress = TRACKER_ITEMS.filter((i) => i.status === "in-progress").length;
    const done = TRACKER_ITEMS.filter((i) => i.status === "done").length;
    expect(stats[1]?.value).toBe(String(inProgress));
    expect(stats[2]?.value).toBe(String(done));
  });

  it("total points sums every item's points field", () => {
    const stats = summaryStats(TRACKER_ITEMS);
    const expectedPoints = TRACKER_ITEMS.reduce((sum, item) => sum + item.points, 0);
    expect(stats[3]?.value).toBe(String(expectedPoints));
  });

  it("an empty item list still returns four stats, all zeroed, never throws", () => {
    const stats = summaryStats([]);
    expect(stats.map((s) => s.value)).toEqual(["0", "0", "0", "0"]);
  });

  it("every stat declares a valid trend value", () => {
    const stats = summaryStats(TRACKER_ITEMS);
    for (const stat of stats) {
      expect(["up", "down", "flat"]).toContain(stat.trend);
    }
  });
});
