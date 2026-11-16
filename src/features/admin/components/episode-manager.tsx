"use client";

import { useEffect } from "react";

import { AddEpisodeForm } from "@/features/admin/components/add-episode-form";
import { EpisodeRow } from "@/features/admin/components/episode-row";
import { NotifyCallout } from "@/features/admin/components/notify-callout";
import { useAdminSubscription } from "@/features/admin/hooks/use-admin-subscription";
import {
  setEpisodeCount,
  subscribeToAdminEpisodes,
  type AdminEpisode,
} from "@/features/admin/services/admin-catalog.client";

type EpisodeManagerProps = {
  showId: string;
  showTitle: string;
  episodeCount: number;
};

/** Seasons and episodes of a series. */
export function EpisodeManager({ showId, showTitle, episodeCount }: EpisodeManagerProps) {
  const episodes = useAdminSubscription<AdminEpisode[]>(`episodes:${showId}`, (onChange, onError) =>
    subscribeToAdminEpisodes(showId, onChange, onError),
  );

  // Keep the title's count of published episodes (shown to viewers) in step.
  const publishedCount =
    episodes.status === "ready" ? episodes.data.filter((item) => item.doc.published).length : null;
  useEffect(() => {
    if (publishedCount !== null && publishedCount !== episodeCount) {
      void setEpisodeCount(showId, publishedCount);
    }
  }, [showId, publishedCount, episodeCount]);

  if (episodes.status === "loading") return <p className="text-soft">Loading episodes…</p>;
  if (episodes.status === "error") {
    return (
      <p role="alert" className="text-danger">
        Couldn’t load the episodes. Reload the page.
      </p>
    );
  }

  const list = episodes.data;
  const seasons = [...new Set(list.map((item) => item.doc.season))].toSorted((a, b) => a - b);
  const latestSeason = seasons.at(-1) ?? 1;
  const nextNumber = (list.at(-1)?.doc.number ?? 0) + 1;

  return (
    <section aria-labelledby="episodes-heading" className="flex flex-col gap-6">
      <div>
        <h2 id="episodes-heading" className="font-display text-2xl font-bold">
          Episodes
        </h2>
        <p className="text-sm text-soft">
          {publishedCount} of {list.length} published. Viewers only see published episodes with a
          ready video.
        </p>
      </div>

      {seasons.map((season) => {
        const inSeason = list.filter((item) => item.doc.season === season);
        return (
          <div key={season} className="flex flex-col gap-3">
            <h3 className="font-display text-lg font-bold">Season {season}</h3>
            <ol className="flex flex-col gap-3">
              {inSeason.map((episode, index) => (
                <EpisodeRow
                  key={episode.id}
                  showId={showId}
                  showTitle={showTitle}
                  episode={episode}
                  seasonIndex={index + 1}
                />
              ))}
            </ol>
          </div>
        );
      })}

      <AddEpisodeForm showId={showId} nextNumber={nextNumber} latestSeason={latestSeason} />
      <NotifyCallout showId={showId} />
    </section>
  );
}
