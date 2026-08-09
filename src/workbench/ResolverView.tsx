// Workbench v3 view (04-Pages-and-Resolver.md, PAGE-1). Renders resolvePage's
// output at the same five boundary viewports AllocationView's PRESETS and
// LadderView's preset widths already anchor on, but for a whole page
// declaration instead of a single component. Purely a read-only diagnostic
// (SHELL-3: only the workbench diagnostic surface self-measures, and this
// view does not even do that): every plan shown here comes straight out of
// resolvePage(declaration, sizeClasses), called with the same classify()
// the shell itself uses, never a re-derived or hand-copied table
// (04-Pages-and-Resolver.md "Resolver contract": Pure, No DOM. Nothing in
// this file reads the window or measures anything; the five stage boxes are
// sized in em purely for visual proportion, they are not resolvePage's
// input).
//
// src/apps/ now ships real page declarations; the two page declarations
// below are direct imports of those, not synthetic fixtures (the
// synthetic-fixture convention src/shell/PageHostDemo.tsx's SYNTHETIC_PAGE
// still uses is a separate, still-open case). Their shapes cover two of
// APP-2's five reference pages (notes/TODO.md, imposition.wiki/04-Pages-and-Resolver.md
// "The reference app's domain is APP-1"): a twoPaneIntent pair,
// mail/inbox's list+detail, and an always-both-visible pair,
// tracker/board's summary+board.

import { useState, type ReactElement } from "react";
import { classify } from "../shell/classify";
import { resolvePage, type PageDeclaration } from "../resolver";
import { MAIL_INBOX_DECLARATION } from "../apps/mail/MailInboxPage";
import { TRACKER_BOARD_PAGE } from "../apps/tracker";

// 02-Allocation.md "The 16px-root dependency": the em thresholds only equal
// the px figures at a 16px root. VERIFY-2's CI canary is what makes that
// assumption safe to hardcode here rather than measuring a real DOM node,
// which this purely-computed view has none of.
const ROOT_FONT_SIZE_PX = 16;

type ResolverPageId = "mail-inbox" | "tracker-board";

const RESOLVER_PAGES: Record<ResolverPageId, PageDeclaration> = {
  "mail-inbox": MAIL_INBOX_DECLARATION,
  "tracker-board": TRACKER_BOARD_PAGE,
};

const RESOLVER_PAGE_IDS: readonly ResolverPageId[] = ["mail-inbox", "tracker-board"];

// Same five boundary viewports as AllocationView's PRESETS and
// tests/ct/support/viewports.ts (mirrored, not imported: src must never
// depend on the tests tree, and AllocationView already establishes the
// "mirror the citation, don't share a runtime import" convention for this
// exact table).
const RESOLVER_STAGES: readonly { label: string; widthPx: number; heightPx: number }[] = [
  { label: "599 x 800", widthPx: 599, heightPx: 800 },
  { label: "600 x 800", widthPx: 600, heightPx: 800 },
  { label: "839 x 800", widthPx: 839, heightPx: 800 },
  { label: "840 x 800", widthPx: 840, heightPx: 800 },
  { label: "852 x 393", widthPx: 852, heightPx: 393 },
];

// Stage box width, purely visual: proportional to the real viewport width
// but scaled down so all five fit a workbench-width row. Not an input to
// resolvePage; the plan is computed from RESOLVER_STAGES' literal px values
// above, exactly like AppShell's own classify() call, never from this box's
// own rendered size.
const STAGE_SCALE = 0.05;

function ResolverStage({
  label,
  widthPx,
  heightPx,
  declaration,
}: {
  label: string;
  widthPx: number;
  heightPx: number;
  declaration: PageDeclaration;
}): ReactElement {
  const sizeClasses = classify(widthPx, heightPx, ROOT_FONT_SIZE_PX);
  const plan = resolvePage(declaration, sizeClasses);
  const widthEm = widthPx / ROOT_FONT_SIZE_PX;
  const heightEm = heightPx / ROOT_FONT_SIZE_PX;
  const visibleRegions = plan.regions.filter((region) => region.visible);

  return (
    <div data-resolver-stage data-width-px={widthPx} data-height-px={heightPx}>
      <div data-resolver-stage-header>
        <span data-resolver-stage-label>{label}</span>
        <span data-resolver-stage-classes>
          {sizeClasses.widthClass}/{sizeClasses.heightClass}
        </span>
      </div>

      <dl data-resolver-plan-summary>
        <dt>Arrangement</dt>
        <dd data-resolver-stage-arrangement data-arrangement={plan.arrangement}>
          {plan.arrangement}
        </dd>
        <dt>Nav pattern</dt>
        <dd data-resolver-stage-nav data-nav={plan.navPattern}>
          {plan.navPattern}
        </dd>
      </dl>

      <table data-resolver-plan-table>
        <thead>
          <tr>
            <th scope="col">Region</th>
            <th scope="col">Visible</th>
            <th scope="col">Order</th>
          </tr>
        </thead>
        <tbody>
          {plan.regions.map((region) => (
            <tr
              key={region.role}
              data-resolver-plan-row
              data-role={region.role}
              data-visible={region.visible}
              data-order={region.order}
            >
              <td>{region.role}</td>
              <td>{String(region.visible)}</td>
              <td>{region.order}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Miniature region sketch: visible regions only, in resolvePage's own
          order, laid out side by side for two-pane and stacked for
          single-pane (resolver-view.css reads data-arrangement, the exact
          value plan.arrangement already carries; nothing here re-derives
          it). Box width is proportional to the real viewport width
          (STAGE_SCALE), display only. */}
      <div
        data-resolver-sketch
        data-arrangement={plan.arrangement}
        style={{ width: `${widthEm * STAGE_SCALE}em` }}
      >
        {visibleRegions.map((region) => (
          <div key={region.role} data-resolver-sketch-region data-role={region.role}>
            {region.role}
          </div>
        ))}
      </div>

      <span data-resolver-stage-dims>
        {widthEm.toFixed(2)}em x {heightEm.toFixed(2)}em
      </span>
    </div>
  );
}

function ResolverView(): ReactElement {
  const [pageId, setPageId] = useState<ResolverPageId>("mail-inbox");
  const declaration = RESOLVER_PAGES[pageId];

  return (
    <div data-resolver-root>
      <div data-workbench-controls>
        <span data-resolver-controls-label>Page</span>
        <div data-resolver-page-picker>
          {RESOLVER_PAGE_IDS.map((id) => (
            <button
              key={id}
              type="button"
              data-resolver-page-option
              data-page={id}
              aria-pressed={id === pageId}
              onClick={() => setPageId(id)}
            >
              {RESOLVER_PAGES[id].page}
            </button>
          ))}
        </div>
      </div>

      <div data-resolver-stages>
        {RESOLVER_STAGES.map((stage) => (
          <ResolverStage key={stage.label} {...stage} declaration={declaration} />
        ))}
      </div>
    </div>
  );
}

export default ResolverView;
