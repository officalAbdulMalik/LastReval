import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const VARIANT_CLASSES = {
  accent: "bg-accent text-accent-foreground",
  inverse: "bg-inverse text-inverse-foreground",
} as const;

type BadgeProps = {
  children: ReactNode;
  variant?: keyof typeof VARIANT_CLASSES;
  className?: string;
};

export function Badge({ children, variant = "inverse", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-block rounded-md px-2 py-1 text-xs leading-none font-extrabold tracking-wide uppercase",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
