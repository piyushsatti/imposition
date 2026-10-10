import type { ReactElement } from "react";
import { resolvePage, type PageDeclaration } from "../core";
import { useSizeClasses } from "./useSizeClasses";

export type PageRegionRenderers = Readonly<Record<string, () => ReactElement>>;

export interface PageHostProps {
  readonly declaration: PageDeclaration;
  readonly regions: PageRegionRenderers;
}

export function PageHost({ declaration, regions }: PageHostProps): ReactElement {
  const sizeClasses = useSizeClasses();
  const plan = resolvePage(declaration, sizeClasses);

  return (
    <div
      data-page-host
      data-page={plan.page}
      data-page-arrangement={plan.arrangement}
      data-nav-pattern={plan.navPattern}
    >
      {plan.regions
        .filter((region) => region.visible)
        .map((region) => {
          const render = regions[region.role];
          return (
            <div
              key={region.role}
              data-page-region={region.role}
              data-page-order={region.order}
            >
              {render ? render() : null}
            </div>
          );
        })}
    </div>
  );
}
