"use client";

import { useId, useState, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";
import { ExistingVideoPicker } from "@/features/admin/components/existing-video-picker";
import { UploadProgress } from "@/features/admin/components/upload-progress";
import { VideoStatus } from "@/features/admin/components/video-status";
import { useVideoUpload } from "@/features/admin/hooks/use-video-upload";
import type { VideoTarget } from "@/features/admin/services/admin-catalog.client";
import type { VideoDoc } from "@/features/catalog/schemas/catalog.schema";
import { videoFileSchema } from "@/features/streaming/schemas/stream-api.schema";
import type { UploadMetadata } from "@/features/streaming/types";

type VideoUploaderProps = {
  target: VideoTarget;
  /** How the video is described on the streaming API (title, type, series, episode…). */
  metadata: UploadMetadata;
  video: VideoDoc | null | undefined;
};

/** Pick a file → uploads to the streaming API → processes → marked ready in the catalogue. */
export function VideoUploader({ target, metadata, video }: VideoUploaderProps) {
  const inputId = useId();
  const [fileError, setFileError] = useState<string | null>(null);
  const { state, start, cancel, retry, attach, canUpload } = useVideoUpload(
    target,
    video,
    metadata,
  );
  const isBusy = state.phase === "uploading";

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const parsed = videoFileSchema.safeParse(file);
    setFileError(parsed.success ? null : (parsed.error.issues[0]?.message ?? null));
    if (parsed.success) start(parsed.data);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <VideoStatus video={video} />
        {isBusy ? null : (
          <>
            <input
              id={inputId}
              type="file"
              accept="video/*,.mp4,.mov,.mkv,.webm,.avi"
              className="sr-only"
              onChange={onPick}
              disabled={!canUpload}
            />
            <label
              htmlFor={inputId}
              aria-disabled={!canUpload}
              className="inline-flex h-9 cursor-pointer items-center rounded-full border border-line-strong px-4 text-sm font-bold transition-colors focus-within:outline-2 focus-within:outline-accent hover:bg-foreground/10 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
            >
              {video ? "Replace video" : "Upload video"}
            </label>
            {canUpload ? (
              <ExistingVideoPicker
                type={metadata.type}
                seriesId={metadata.type === "episode" ? metadata.seriesId : undefined}
                onPick={attach}
              />
            ) : null}
          </>
        )}
      </div>

      <UploadProgress state={state} onCancel={cancel} onRetry={retry} />
      {state.phase === "idle" && video?.status === "failed" ? (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-xs text-danger">
            Processing failed. Retry, or upload another file.
          </p>
          {retry ? (
            <Button variant="glass" size="sm" onClick={retry}>
              Retry processing
            </Button>
          ) : null}
        </div>
      ) : null}
      {fileError ? (
        <p role="alert" className="text-xs text-danger">
          {fileError}
        </p>
      ) : null}
      {!canUpload ? (
        <p className="text-xs text-muted">Video uploads aren’t available (see the notice above).</p>
      ) : null}
    </div>
  );
}
