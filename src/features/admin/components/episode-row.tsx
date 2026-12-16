"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { VideoUploader } from "@/features/admin/components/video-uploader";
import {
  deleteEpisode,
  setPublished,
  type AdminEpisode,
} from "@/features/admin/services/admin-catalog.client";

type EpisodeRowProps = {
  showId: string;
  showTitle: string;
  episode: AdminEpisode;
  /** Position within its season, e.g. 2 for S2 E2. */
  seasonIndex: number;
};

export function EpisodeRow({ showId, showTitle, episode, seasonIndex }: EpisodeRowProps) {
  const { doc } = episode;
  const [failed, setFailed] = useState(false);
  const target = { kind: "episode", showId, number: doc.number } as const;
  const ready = doc.video?.status === "ready";

  const run = (action: () => Promise<void>) => {
    setFailed(false);
    action().catch(() => setFailed(true));
  };

  const onDelete = () => {
    if (
      window.confirm(
        `Delete episode ${doc.number} “${doc.title}”? Its video stays on the streaming service.`,
      )
    ) {
      run(() => deleteEpisode(showId, doc.number));
    }
  };

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 md:flex-row md:items-start md:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-xs font-bold tracking-widest text-accent uppercase">
          S{doc.season} · E{seasonIndex} <span className="text-muted">(#{doc.number})</span>
        </p>
        <p className="truncate font-semibold">{doc.title}</p>
        <p className="text-xs text-muted">
          {doc.published ? "Published" : "Draft — hidden from viewers"}
        </p>
        {failed ? (
          <p role="alert" className="text-xs text-danger">
            That didn’t save. Try again.
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-3 md:items-end">
        <VideoUploader
          target={target}
          metadata={{
            title: `${showTitle} · S${doc.season} E${seasonIndex} · ${doc.title}`,
            type: "episode",
            seriesId: showId,
            seasonNumber: doc.season,
            episodeNumber: seasonIndex,
          }}
          video={doc.video}
        />
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={doc.published ? "glass" : "accent"}
            disabled={!ready && !doc.published}
            onClick={() => run(() => setPublished(target, !doc.published))}
          >
            {doc.published ? "Unpublish" : "Publish"}
          </Button>
          <Button size="sm" variant="danger" onClick={onDelete}>
            Delete
          </Button>
        </div>
      </div>
    </li>
  );
}
