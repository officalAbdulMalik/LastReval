import Link from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const VARIANT_CLASSES = {
  accent: "bg-accent text-accent-foreground hover:bg-accent/90",
  glass:
    "border border-foreground/18 bg-foreground/12 text-foreground backdrop-blur-md hover:bg-foreground/18",
  inverse: "bg-inverse text-inverse-foreground hover:bg-inverse/90",
  dark: "bg-background text-foreground hover:bg-background/85",
} as const;

const SIZE_CLASSES = {
  md: "h-11 gap-2 px-5 text-sm font-bold",
  lg: "h-14 gap-2.5 px-7 text-base font-extrabold sm:text-lg",
} as const;

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: keyof typeof VARIANT_CLASSES;
  size?: keyof typeof SIZE_CLASSES;
};

export function ButtonLink({
  variant = "accent",
  size = "md",
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:hover:-translate-y-0.5",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}
