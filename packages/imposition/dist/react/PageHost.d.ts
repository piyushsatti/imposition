import type { ReactElement } from "react";
import { type PageDeclaration } from "../core";
export type PageRegionRenderers = Readonly<Record<string, () => ReactElement>>;
export interface PageHostProps {
    readonly declaration: PageDeclaration;
    readonly regions: PageRegionRenderers;
}
export declare function PageHost({ declaration, regions }: PageHostProps): ReactElement;
