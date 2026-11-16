import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { HighlightBadge } from "@/features/catalog/components/highlight-badge";
import { PosterArt } from "@/features/catalog/components/poster-art";
import { ShowLength } from "@/features/catalog/components/show-length";
import type { Show } from "@/features/catalog/types";
import { ROUTES } from "@/lib/constants";
import { formatCount } from "@/lib/format-count";

type ShowCardProps = {
  show: Show;
};

/** Poster with title and a year · views · rating line, for grids. */
export function ShowCard({ show }: ShowCardProps) {
  return (
    <Link
      href={`${ROUTES.title}/${show.id}`}
      className="group relative flex flex-col gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      <PosterArt
        art={show.art}
        imageUrl={show.backdropUrl}
        frame="tall"
        className="aspect-2/3 rounded-2xl"
      >
        <HighlightBadge highlight={show.highlight} />
        <span className="absolute top-3 right-3 rounded-md border border-foreground/30 bg-background/50 px-1.5 py-0.5 text-xs font-bold backdrop-blur-sm">
          {show.ageRating}
        </span>
        <span className="absolute inset-x-3 bottom-3 flex items-center justify-between text-xs font-semibold text-bright">
          <span className="rounded-md bg-background/50 px-1.5 py-0.5 tracking-wide uppercase backdrop-blur-sm">
            {show.format === "film" ? "Film" : "Series"}
          </span>
          <ShowLength show={show} />
        </span>
      </PosterArt>

      <span className="flex flex-col gap-1.5 px-0.5">
        <span className="truncate font-bold transition-colors group-hover:text-accent">
          {show.title}
        </span>
        <span className="flex items-center gap-3 text-xs font-semibold text-soft">
          <span>{show.year}</span>
          <span className="flex items-center gap-1">
            <Icon name="eye" className="size-3.5" />
            <span className="sr-only">Views:</span>
            {formatCount(show.viewCount)}
          </span>
          <span className="ml-auto flex items-center gap-1 text-foreground">
            <Icon name="star-filled" className="size-3.5 text-accent" />
            <span className="sr-only">Rating:</span>
            {show.rating.toFixed(1)}
          </span>
        </span>
      </span>
    </Link>
  );
}
