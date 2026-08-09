// C1 hazard fixtures (CRITERIA.md C1): the card placed inside three sizing
// contexts, each deliberately left content-sized. Mirrored arm A's
// fixtures.tsx shape exactly (same four fixtures, same
// data-fixture-stage vocabulary) so both arms were exercised by
// structurally identical fixtures; arm A was removed after the SHAPE-1
// decision (see ../DECISION.md and commit c5e3d8e).
// `PlainFixture` is the non-hazard control: a definite-sized parent,
// direct child, the case every layout primitive is supposed to guarantee
// by default (03-Shape.md R2). It also doubles as the target for the C3
// resize-storm test (tests/ct/prototypes/arm-b.spec.ts), since arm B needs
// no wrapper convention the way arm A did (spike Q2's self-query
// restriction is a container-query-only concern; ResizeObserver can
// observe the card's own root element directly).
//
// Only [data-fixture-stage] ever receives a definite inline size (set
// inline by gallery.tsx from the `?width=` query param, in em). The hazard
// element directly inside it never does: that gap is exactly what C1 is
// testing, and per CRITERIA.md, a collapse here would be a defect in arm
// B's own component, not the CSS Containment hazard (arm B applies no
// container-type anywhere).
import type { ReactElement } from "react";
import type { InboxCardProps } from "../shared/InboxCard.contract";
import { InboxCardB } from "./InboxCardB";

interface FixtureProps {
  card: InboxCardProps;
  stageWidthEm: number;
}

export function PlainFixture({ card, stageWidthEm }: FixtureProps): ReactElement {
  return (
    <div data-fixture-stage="plain" style={{ width: `${stageWidthEm}em` }}>
      <InboxCardB {...card} />
    </div>
  );
}

export function DefaultFlexItemFixture({ card, stageWidthEm }: FixtureProps): ReactElement {
  return (
    <div data-fixture-stage="flex" style={{ width: `${stageWidthEm}em` }}>
      <div data-fixture-flex-default>
        <InboxCardB {...card} />
      </div>
    </div>
  );
}

export function GridAutoFitFixture({ card, stageWidthEm }: FixtureProps): ReactElement {
  return (
    <div data-fixture-stage="grid" style={{ width: `${stageWidthEm}em` }}>
      <div data-fixture-grid-autofit>
        <InboxCardB {...card} />
      </div>
    </div>
  );
}

export function AbsoluteNoWidthFixture({ card, stageWidthEm }: FixtureProps): ReactElement {
  return (
    <div data-fixture-stage="absolute" style={{ height: "10em", width: `${stageWidthEm}em` }}>
      <div data-fixture-absolute-nowidth>
        <InboxCardB {...card} />
      </div>
    </div>
  );
}
