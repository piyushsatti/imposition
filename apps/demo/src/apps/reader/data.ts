// Static demo data for reader/article (APP-2: thin demo apps sharing one
// component vocabulary). No API, no persistence, no fixtures shared with
// mail, notes, or tracker: one plain long-form article, enough sections to
// exercise the toc rail at every ladder band. Section ids are stable,
// kebab-case, and match the heading they anchor.

export interface ArticleSection {
  readonly id: string;
  readonly heading: string;
  readonly paragraphs: readonly [string, string];
}

export interface Article {
  readonly title: string;
  readonly author: string;
  /** ISO 8601 date, no time component. */
  readonly date: string;
  readonly sections: readonly ArticleSection[];
}

export const ARTICLE: Article = {
  title: "Designing Interfaces That Bend Without Breaking",
  author: "Rosa Iyer",
  date: "2026-07-18",
  sections: [
    {
      id: "why-adaptive-ui",
      heading: "Why adaptive UI",
      paragraphs: [
        "A screen is never one fixed size for long. The same layout gets opened on a phone in one hand, a laptop propped on a desk, and a monitor twice as wide as either. Treating any single one of those as the canonical shape means the other two are always the afterthought, patched in later with whatever room is left.",
        "Adaptive interfaces start from the opposite assumption: the available space is a variable, not a constant, and the layout has to answer to it directly. That reframes the design problem from picking one arrangement to describing a small set of arrangements and the rule that chooses among them.",
      ],
    },
    {
      id: "measuring-instead-of-guessing",
      heading: "Measuring instead of guessing",
      paragraphs: [
        "A common shortcut is to key every layout decision off the browser window's width. It is easy to reach for, but it quietly assumes a component always fills the whole viewport, which stops being true the moment that component sits inside a sidebar, a card, or a split pane next to something else.",
        "A more durable approach has each component measure its own box and choose its own presentation from that number, independent of whatever the rest of the page is doing. Two copies of the same component, one full width and one squeezed into a narrow column, then each degrade correctly on their own terms instead of sharing a single, often wrong, judgment call.",
      ],
    },
    {
      id: "the-cost-of-hidden-breakpoints",
      heading: "The cost of hidden breakpoints",
      paragraphs: [
        "Breakpoints scattered across many files are hard to audit. A width threshold buried in one component's stylesheet and a similar but not identical one in another means the interface subtly disagrees with itself as the window resizes, even though each rule in isolation looks reasonable.",
        "Centralizing that decision in one place, a single classifier every consumer reads from, turns a hundred small guesses into one documented rule. Anyone auditing the system checks that one function instead of grepping the whole codebase for stray width comparisons.",
      ],
    },
    {
      id: "arrangement-versus-presentation",
      heading: "Arrangement versus presentation",
      paragraphs: [
        "It helps to separate two questions that often get tangled together: which regions of a page exist and in what order, versus how one already-visible piece of content chooses to present itself. The first is a structural decision about the page as a whole; the second is a local decision a single component can make safely on its own.",
        "Keeping those two concerns in different places, one driven by a page-level resolver and the other by a component's own measured container, means a change to one never accidentally reaches into the other. A component that gets narrower can drop a label without ever needing to know whether a sibling region still exists.",
      ],
    },
    {
      id: "designing-for-the-boundary",
      heading: "Designing for the boundary",
      paragraphs: [
        "The interesting behavior in an adaptive layout rarely happens in the middle of a size range; it happens exactly at the edges, the pixel or two around a threshold where the layout flips from one arrangement to another. Testing only comfortable midpoints misses the case most likely to be wrong.",
        "A useful habit is to check the layout just below a boundary and just at it, side by side, every time a threshold is touched. That pair of checks catches the off-by-one errors that a single midpoint screenshot never would, and it keeps the boundary honest as the rest of the interface changes around it.",
      ],
    },
    {
      id: "what-stays-constant",
      heading: "What stays constant",
      paragraphs: [
        "Not everything about a layout should move. Line length is a good example: prose reads best within a fairly narrow measure regardless of how wide the surrounding window happens to be, so a long-form article keeps its text column at a comfortable width and lets the extra space around it go to something else, like a table of contents, rather than stretching the paragraph itself.",
        "That distinction, between what should respond to available space and what should hold steady on its own terms, is itself a design decision worth writing down. An interface that adapts everything indiscriminately is just as hard to reason about as one that adapts nothing at all.",
      ],
    },
  ],
};
