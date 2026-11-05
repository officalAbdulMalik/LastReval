import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ScrollRowProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Horizontally scrolling list of cards, with the scrollbar hidden.
 * Extra padding (offset by negative margin) gives hover-lifted cards room so they aren't clipped.
 */
export function ScrollRow({ children, className }: ScrollRowProps) {
  return (
    <ul
      className={cn(
        "-mx-4 -my-4 scrollbar-none flex overflow-x-auto px-4 py-5 sm:-mx-3 sm:px-3",
        className,
      )}
    >
      {children}
    </ul>
  );
}
