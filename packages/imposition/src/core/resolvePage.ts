import { navPatternFor, type NavPattern, type SizeClasses } from "./classify";
import type { PageDeclaration } from "./PageDeclaration";

export type Arrangement = "single-pane" | "two-pane";

export interface RegionPlacement {
  readonly role: string;
  readonly visible: boolean;
  readonly order: number;
}

export interface PagePlan {
  readonly page: string;
  readonly arrangement: Arrangement;
  readonly navPattern: NavPattern;
  readonly regions: readonly RegionPlacement[];
}

export function resolvePage(declaration: PageDeclaration, sizeClasses: SizeClasses): PagePlan {
  const navPattern = navPatternFor(sizeClasses.widthClass, sizeClasses.heightClass);

  const { twoPaneIntent } = declaration;
  const showsBothPanes = twoPaneIntent !== undefined && sizeClasses.twoPaneCapable;
  const arrangement: Arrangement = showsBothPanes ? "two-pane" : "single-pane";

  const hiddenRole =
    twoPaneIntent !== undefined && !sizeClasses.twoPaneCapable ? twoPaneIntent.secondary : null;

  const sorted = [...declaration.regions].sort((a, b) => a.priority - b.priority);

  const regions: RegionPlacement[] = sorted.map((region, order) => ({
    role: region.role,
    visible: region.role !== hiddenRole,
    order,
  }));

  return {
    page: declaration.page,
    arrangement,
    navPattern,
    regions,
  };
}
