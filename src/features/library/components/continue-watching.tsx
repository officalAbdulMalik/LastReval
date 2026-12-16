"use client";

import { ContinueWatchingRow } from "@/features/catalog/components/continue-watching-row";
import type { ContinueWatchingItem, Show, VideoIndex } from "@/features/catalog/types";
import { useProgress } from "@/features/library/hooks/use-progress";
import { formatClock } from "@/lib/format-duration";

/** Hide titles the viewer has basically finished. */
const FINISHED_PERCENT = 95;

type ContinueWatchingProps = {
  shows: Show[];
  /** Links the streaming API's videos back to their titles and episodes. */
  videoIndex: VideoIndex;
};

/** The signed-in viewer's in-progress titles. Renders nothing for guests or when empty. */
export function ContinueWatching({ shows, videoIndex }: ContinueWatchingProps) {
  const { entries, state } = useProgress();
  if (state !== "ready") return null;

  const byId = new Map(shows.map((show) => [show.id, show]));
  const seen = new Set<string>();
  const items: ContinueWatchingItem[] = entries.flatMap((entry) => {
    const place = videoIndex[entry.videoId];
    const show = place ? byId.get(place.showId) : undefined;
    // One card per title: the most recently watched episode wins.
    if (!place || !show || seen.has(show.id) || entry.percentage >= FINISHED_PERCENT) return [];
    seen.add(show.id);
    return [
      {
        show,
        episode: place.episode,
        timeLeft: formatClock(Math.max(0, entry.durationSeconds - entry.positionSeconds)),
        progress: Math.round(entry.percentage),
      },
    ];
  });

  return <ContinueWatchingRow items={items} />;
}
