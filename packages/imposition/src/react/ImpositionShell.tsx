import type { ReactElement, ReactNode } from "react";
import { navPatternFor, type NavPattern } from "../core/classify";
import { useSizeClasses } from "./useSizeClasses";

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

const BOTTOM_BAR_MAX_DESTINATIONS = 5;

function destinationsForNavPattern(
  pattern: NavPattern,
  destinations: readonly ShellDestination[],
): readonly ShellDestination[] {
  if (pattern !== "bottom-bar" || destinations.length <= BOTTOM_BAR_MAX_DESTINATIONS) {
    return destinations;
  }
  if (typeof import.meta !== "undefined" && import.meta.env?.DEV) {
    console.warn(
      `ImpositionShell: bottom-bar supports at most ${BOTTOM_BAR_MAX_DESTINATIONS} destinations; truncating.`,
    );
  }
  return destinations.slice(0, BOTTOM_BAR_MAX_DESTINATIONS);
}

function ShellNav({
  pattern,
  destinations,
  currentId,
}: {
  pattern: NavPattern;
  destinations: readonly ShellDestination[];
  currentId?: string | undefined;
}): ReactElement {
  return (
    <nav data-shell-nav data-nav-pattern={pattern} aria-label="Primary">
      {destinations.map((dest) => (
        <a
          key={dest.id}
          data-nav-item
          href={dest.href}
          aria-current={currentId === dest.id ? "page" : undefined}
        >
          {dest.label}
        </a>
      ))}
    </nav>
  );
}

export function ImpositionShell({
  destinations,
  currentId,
  children,
}: ImpositionShellProps): ReactElement {
  const { widthClass, heightClass, twoPaneCapable } = useSizeClasses();
  const navPattern = navPatternFor(widthClass, heightClass);
  const navDestinations = destinationsForNavPattern(navPattern, destinations);

  return (
    <div
      id="app"
      data-app-root
      data-width-class={widthClass}
      data-height-class={heightClass}
      data-two-pane={twoPaneCapable ? "true" : "false"}
      data-nav-pattern={navPattern}
    >
      <ShellNav pattern={navPattern} destinations={navDestinations} currentId={currentId} />
      <main data-shell-main>{children}</main>
    </div>
  );
}
