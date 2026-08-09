// C1 hazard fixtures (CRITERIA.md C1): the card placed inside three
// sizing contexts, each deliberately left content-sized, so the
// containment collapse hazard (03-Shape.md "Containment rule") is free to
// manifest if arm A's wrapper convention (InboxCardA.tsx's
// `[data-ib-a-wrapper]`, `width: 100%`) doesn't hold. `PlainFixture` is
// the non-hazard control: a definite-sized parent, direct child, the case
// every layout primitive is supposed to guarantee by default (03-Shape.md
// R2).
//
// Only [data-fixture-stage] ever receives a definite inline size (set
// inline by gallery.tsx from the `?width=` query param, in em, so it
// composes with the CT test's assertions the same unit the ladder is
// authored in). The hazard element directly inside it never does: that
// gap between "outer box is definite" and "the element right above the
// card is not" is exactly what C1 is testing.
import type { ReactElement } from "react";
import type { InboxCardProps } from "../shared/InboxCard.contract";
import { InboxCardA } from "./InboxCardA";

interface FixtureProps {
  card: InboxCardProps;
  stageWidthEm: number;
}

export function PlainFixture({ card, stageWidthEm }: FixtureProps): ReactElement {
  return (
    <div data-fixture-stage="plain" style={{ width: `${stageWidthEm}em` }}>
      <InboxCardA {...card} />
    </div>
  );
}

export function DefaultFlexItemFixture({ card, stageWidthEm }: FixtureProps): ReactElement {
  return (
    <div data-fixture-stage="flex" style={{ width: `${stageWidthEm}em` }}>
      <div data-fixture-flex-default>
        <InboxCardA {...card} />
      </div>
    </div>
  );
}

export function GridAutoFitFixture({ card, stageWidthEm }: FixtureProps): ReactElement {
  return (
    <div data-fixture-stage="grid" style={{ width: `${stageWidthEm}em` }}>
      <div data-fixture-grid-autofit>
        <InboxCardA {...card} />
      </div>
    </div>
  );
}

export function AbsoluteNoWidthFixture({ card, stageWidthEm }: FixtureProps): ReactElement {
  return (
    <div data-fixture-stage="absolute" style={{ height: "10em", width: `${stageWidthEm}em` }}>
      <div data-fixture-absolute-nowidth>
        <InboxCardA {...card} />
      </div>
    </div>
  );
}
