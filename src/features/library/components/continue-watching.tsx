"use client";

import { ContinueWatchingRow } from "@/features/catalog/components/continue-watching-row";
import type { ContinueWatchingItem, Show } from "@/features/catalog/types";
import { useProgress } from "@/features/library/hooks/use-progress";
import { formatClock } from "@/lib/format-duration";

/** Hide titles the viewer has basically finished. */
const FINISHED_RATIO = 0.95;

type ContinueWatchingProps = {
  shows: Show[];
};

/** The signed-in viewer's in-progress titles. Renders nothing for guests or when empty. */
export function ContinueWatching({ shows }: ContinueWatchingProps) {
  const { entries, state } = useProgress();
  if (state !== "ready") return null;

  const byId = new Map(shows.map((show) => [show.id, show]));
  const items: ContinueWatchingItem[] = entries.flatMap((entry) => {
    const show = byId.get(entry.showId);
    const ratio = entry.durationSeconds > 0 ? entry.positionSeconds / entry.durationSeconds : 0;
    if (!show || ratio >= FINISHED_RATIO) return [];
    return [
      {
        show,
        episode: entry.episode,
        timeLeft: formatClock(entry.durationSeconds - entry.positionSeconds),
        progress: Math.round(ratio * 100),
      },
    ];
  });

  return <ContinueWatchingRow items={items} />;
}
