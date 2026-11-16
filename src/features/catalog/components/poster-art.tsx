import type { ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { ShowScene } from "@/features/catalog/components/show-scene";
import type { SceneFrame } from "@/features/catalog/scenes/scene-svg";
import type { ShowArt } from "@/features/catalog/types";
import { cn } from "@/lib/utils";

type PosterArtProps = {
  art: ShowArt;
  imageUrl?: string;
  frame: SceneFrame;
  /** Set false when the card already shows its own play button. */
  playOnHover?: boolean;
  className?: string;
  children?: ReactNode;
};

/**
 * Show artwork card. Inside a `group` link it lifts, glows, comes to life
 * (the scene animates) and shows a play button on hover.
 */
export function PosterArt({
  art,
  imageUrl,
  frame,
  playOnHover = true,
  className,
  children,
}: PosterArtProps) {
  return (
    <span
      className={cn(
        "relative block overflow-hidden bg-surface ring-1 ring-foreground/8 transition duration-300 group-hover:shadow-2xl group-hover:shadow-accent/15 group-hover:ring-accent/60 motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:scale-103",
        className,
      )}
    >
      <ShowScene art={art} imageUrl={imageUrl} frame={frame} />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-transparent from-50% to-black/90"
      />
      {playOnHover ? (
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 flex size-14 -translate-1/2 scale-75 items-center justify-center rounded-full bg-accent text-accent-foreground opacity-0 shadow-lg transition duration-300 group-hover:scale-100 group-hover:opacity-100"
        >
          <Icon name="play" className="size-5" />
        </span>
      ) : null}
      {children}
    </span>
  );
}
