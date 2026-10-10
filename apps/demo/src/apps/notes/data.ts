// Static demo data for notes/list (APP-2: three thin demo apps sharing one
// component vocabulary). No API, no persistence, no fixtures shared with
// mail or tracker: enough distinct notes to exercise the list plus its
// read-only preview at every ladder band.

export interface Note {
  readonly id: string;
  readonly title: string;
  readonly snippet: string;
  readonly body: string;
  /** ISO 8601 date, no time component. */
  readonly date: string;
}

export const NOTES: readonly Note[] = [
  {
    id: "note-1",
    title: "Sprint retro notes",
    snippet: "Velocity held steady; onboarding docs still the top blocker.",
    body: "Velocity held steady this sprint. The onboarding docs are still the top blocker raised by two new hires; the action item is to pair-write a walkthrough before the next sprint starts. Everyone agreed the daily standup time works better at 9:30 than 9:00.",
    date: "2026-08-04",
  },
  {
    id: "note-2",
    title: "Grocery list",
    snippet: "Oat milk, sourdough, the good coffee beans, dish soap.",
    body: "Oat milk, sourdough, the good coffee beans, dish soap, a bag of clementines, and the sharp cheddar if the deli has it back in stock.",
    date: "2026-08-06",
  },
  {
    id: "note-3",
    title: "Book notes: The Left Hand of Darkness",
    snippet: "Chapter 7: the gender-ambiguity worldbuilding really lands.",
    body: "Chapter 7: the gender-ambiguity worldbuilding really lands here, especially the framing of kemmer as a shared social event rather than a private one. Want to reread the introduction once I finish; Le Guin's own framing of the thought experiment is worth revisiting cold.",
    date: "2026-08-01",
  },
  {
    id: "note-4",
    title: "Apartment hunting",
    snippet: "Shortlist: the Elm St. two-bed, the Fifth Ave loft, and the co-op.",
    body: "Shortlist: the Elm St. two-bed (closest to the train, but the kitchen is small), the Fifth Ave loft (great light, no dishwasher), and the co-op on Prescott (cheapest, but the board interview is in three weeks). Need to see all three again before deciding.",
    date: "2026-07-29",
  },
  {
    id: "note-5",
    title: "Gift ideas",
    snippet: "A nice mug, the trail-running socks, or that print she liked.",
    body: "A nice mug from the ceramics stall, the trail-running socks she pointed out twice, or the print she kept going back to at the gallery. Leaning toward the print if it is still there.",
    date: "2026-07-22",
  },
];
