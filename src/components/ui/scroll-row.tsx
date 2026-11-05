import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ScrollRowProps = {
  children: ReactNode;
  className?: string;
};

/** Horizontally scrolling list of cards, with the scrollbar hidden. */
export function ScrollRow({ children, className }: ScrollRowProps) {
  return (
    <ul
      className={cn(
        "-mx-4 scrollbar-none flex overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0",
        className,
      )}
    >
      {children}
    </ul>
  );
}
