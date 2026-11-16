import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { ShowScene } from "@/features/catalog/components/show-scene";
import type { Episode, Show } from "@/features/catalog/types";
import { ROUTES } from "@/lib/constants";
import { formatClock } from "@/lib/format-duration";
import { cn } from "@/lib/utils";

type EpisodeListProps = {
  show: Show;
  episodes: Episode[];
  /** Highlights the episode that is playing. */
  currentEpisode?: number;
  /** Compact rows without thumbnails, for tight spaces. */
  compact?: boolean;
};

export function EpisodeList({ show, episodes, currentEpisode, compact = false }: EpisodeListProps) {
  return (
    <ol className="flex flex-col gap-2">
      {episodes.map((episode) => {
        const isCurrent = episode.number === currentEpisode;
        return (
          <li key={episode.number}>
            <Link
              href={`${ROUTES.watch}/${show.id}/${episode.number}`}
              aria-current={isCurrent ? "true" : undefined}
              className={cn(
                "group flex items-center gap-4 rounded-xl border px-3 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-accent",
                isCurrent
                  ? "border-accent/60 bg-accent/10"
                  : "border-foreground/10 bg-background/40 backdrop-blur-sm hover:border-foreground/25",
              )}
            >
              {compact ? (
                <span className="w-6 text-center font-display text-lg font-extrabold text-accent">
                  {episode.number}
                </span>
              ) : (
                <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-surface sm:w-36">
                  <ShowScene
                    art={show.art}
                    imageUrl={episode.thumbnailUrl ?? show.backdropUrl}
                    frame="wide"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                    <Icon name="play" className="size-5" />
                  </span>
                </span>
              )}
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                {compact ? null : (
                  <span className="text-xs font-bold tracking-wide text-accent uppercase">
                    {isCurrent ? "Now playing" : `Episode ${episode.number}`}
                  </span>
                )}
                <span className="truncate font-semibold">{episode.title}</span>
              </span>
              <span className="text-sm text-soft tabular-nums">
                {formatClock(episode.durationSeconds)}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
