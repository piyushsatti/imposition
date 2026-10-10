import { type NavPattern, type SizeClasses } from "./classify";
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
export declare function resolvePage(declaration: PageDeclaration, sizeClasses: SizeClasses): PagePlan;
