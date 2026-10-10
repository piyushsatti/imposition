import type { ReactElement, ReactNode } from "react";
export interface ShellDestination {
    readonly id: string;
    readonly label: string;
    readonly href: string;
}
export interface ImpositionShellProps {
    readonly destinations: readonly ShellDestination[];
    readonly currentId?: string | undefined;
    readonly children: ReactNode;
}
export declare function ImpositionShell({ destinations, currentId, children, }: ImpositionShellProps): ReactElement;
