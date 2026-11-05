import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type BadgeProps = {
  children: ReactNode;
  className?: string;
};

export function Badge({ children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-block rounded-md bg-accent px-2 py-1 text-xs leading-none font-extrabold tracking-wide text-accent-foreground uppercase",
        className,
      )}
    >
      {children}
    </span>
  );
}
