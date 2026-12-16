"use client";

import Image from "next/image";
import { useId, useState, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { VideoEditForm } from "@/features/admin/components/video-edit-form";
import { VideoPlayer } from "@/features/catalog/components/video-player";
import { posterFileSchema } from "@/features/streaming/schemas/stream-api.schema";
import {
  deleteVideo,
  getAdminVideo,
  replacePoster,
  retryUpload,
} from "@/features/streaming/services/stream-api.client";
import { streamSourceFor } from "@/features/streaming/source";
import type { StreamVideo } from "@/features/streaming/types";
import { formatClock } from "@/lib/format-duration";
import { cn } from "@/lib/utils";

type VideoRowProps = {
  video: StreamVideo;
  seriesTitle: string | undefined;
  onChanged: (video: StreamVideo) => void;
  onDeleted: (videoId: string) => void;
};

const DATE_FORMAT = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function StatusBadge({ status }: { status: StreamVideo["status"] }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize",
        status === "ready" && "bg-accent/15 text-accent",
        status === "failed" && "bg-danger/15 text-danger",
        (status === "uploading" || status === "processing") && "bg-foreground/10 text-bright",
      )}
    >
      {status}
    </span>
  );
}

function placeOf(video: StreamVideo, seriesTitle: string | undefined): string | null {
  if (video.type !== "episode") return null;
  const series = seriesTitle ?? video.seriesId ?? "Unknown series";
  return `${series} · S${video.seasonNumber ?? 1} · E${video.episodeNumber ?? "?"}`;
}

/** One video in the admin library, with its actions. */
export function VideoRow({ video, seriesTitle, onChanged, onDeleted }: VideoRowProps) {
  const posterInputId = useId();
  const [dialog, setDialog] = useState<"edit" | "preview" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isProcessing = video.status === "processing" || video.status === "uploading";

  const run = async (label: string, action: () => Promise<void>) => {
    setBusy(label);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That didn’t work. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const onPoster = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const parsed = posterFileSchema.safeParse(file);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Use a JPG, PNG or WebP image.");
      return;
    }
    void run("poster", async () => onChanged(await replacePoster(video.id, parsed.data)));
  };

  const onRetry = (uploadId: string) =>
    void run("retry", async () => {
      await retryUpload(uploadId);
      onChanged(await getAdminVideo(video.id));
    });

  const onDelete = () => {
    if (!window.confirm(`Delete “${video.title}” and all its files? This can’t be undone.`)) return;
    void run("delete", async () => {
      await deleteVideo(video.id);
      onDeleted(video.id);
    });
  };

  const place = placeOf(video, seriesTitle);
  const details = [
    video.type,
    video.isFree ? "free" : null,
    video.duration ? formatClock(video.duration) : null,
    video.resolutions?.length ? video.resolutions.map((r) => `${r}p`).join(" · ") : null,
    video.createdAt ? DATE_FORMAT.format(new Date(video.createdAt)) : null,
  ].filter(Boolean);

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 md:flex-row md:items-center">
      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-raised md:w-40">
        {video.posterUrl ? (
          // Signed, short-lived address from the streaming service: served as is.
          <Image
            src={video.posterUrl}
            alt=""
            fill
            sizes="10rem"
            unoptimized
            className="object-cover"
          />
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={video.status} />
          {place ? <span className="text-xs font-bold text-accent">{place}</span> : null}
        </div>
        <p className="line-clamp-2 font-semibold">{video.title}</p>
        <p className="text-xs text-soft capitalize">{details.join(" · ")}</p>
        {video.status === "failed" && video.error ? (
          <p className="text-xs text-danger">{video.error}</p>
        ) : null}
        {error ? (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 md:max-w-xs md:justify-end">
        <Button
          variant="glass"
          size="sm"
          disabled={video.status !== "ready"}
          onClick={() => setDialog("preview")}
        >
          Preview
        </Button>
        <Button variant="glass" size="sm" onClick={() => setDialog("edit")}>
          Edit
        </Button>
        <input
          id={posterInputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={onPoster}
          disabled={busy !== null || video.status !== "ready"}
        />
        <label
          htmlFor={posterInputId}
          aria-disabled={busy !== null || video.status !== "ready"}
          className="inline-flex h-9 cursor-pointer items-center rounded-full border border-line-strong px-4 text-sm font-bold transition-colors focus-within:outline-2 focus-within:outline-accent hover:bg-foreground/10 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        >
          {busy === "poster" ? "Saving…" : "Poster"}
        </label>
        {video.status === "failed" && video.uploadId ? (
          <Button
            variant="glass"
            size="sm"
            disabled={busy !== null}
            onClick={() => video.uploadId && onRetry(video.uploadId)}
          >
            {busy === "retry" ? "Retrying…" : "Retry"}
          </Button>
        ) : null}
        <Button
          variant="danger"
          size="sm"
          disabled={busy !== null || isProcessing}
          title={isProcessing ? "Wait until processing finishes" : undefined}
          onClick={onDelete}
        >
          {busy === "delete" ? "Deleting…" : "Delete"}
        </Button>
      </div>

      <ModalDialog open={dialog === "edit"} onClose={() => setDialog(null)} title="Edit video">
        <VideoEditForm
          video={video}
          onSaved={(fresh) => {
            onChanged(fresh);
            setDialog(null);
          }}
        />
      </ModalDialog>
      <ModalDialog
        open={dialog === "preview"}
        onClose={() => setDialog(null)}
        title={video.title}
        className="w-3xl"
      >
        <VideoPlayer
          title={video.title}
          src={streamSourceFor(video.id)}
          durationSeconds={video.duration ?? 0}
          poster={null}
        />
      </ModalDialog>
    </li>
  );
}
