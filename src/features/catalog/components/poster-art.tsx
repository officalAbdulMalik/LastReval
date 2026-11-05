import Image from "next/image";
import type { ReactNode } from "react";

import type { ShowArt } from "@/features/catalog/types";
import { cn } from "@/lib/utils";

type PosterArtProps = {
  art: ShowArt;
  /** Responsive `sizes` hint for next/image. */
  sizes: string;
  className?: string;
  children?: ReactNode;
};

/** Show artwork: the image when there is one, otherwise the gradient, with a dark fade for text. */
export function PosterArt({ art, sizes, className, children }: PosterArtProps) {
  return (
    <span
      className={cn(
        "relative block overflow-hidden ring-1 ring-foreground/8 transition-transform duration-200 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-102",
        className,
      )}
      style={{ background: art.gradient }}
    >
      {art.image ? (
        <Image src={art.image} alt="" fill sizes={sizes} className="object-cover" />
      ) : null}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-transparent from-45% to-black/85"
      />
      {children}
    </span>
  );
}
