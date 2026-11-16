import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

const VARIANT_CLASSES = {
  accent: "bg-accent text-accent-foreground hover:bg-accent/90",
  glass: "border border-line-strong bg-surface text-foreground hover:bg-foreground/10",
  danger: "border border-danger/50 text-danger hover:bg-danger/10",
} as const;

const SIZE_CLASSES = {
  sm: "h-9 gap-1.5 px-4 text-sm font-bold",
  md: "h-11 gap-2 px-5 text-sm font-bold",
} as const;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANT_CLASSES;
  size?: keyof typeof SIZE_CLASSES;
};

export function Button({
  variant = "accent",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}
