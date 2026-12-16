"use client";

import { useId, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { VideoStatus } from "@/features/admin/components/video-status";
import { useVideoUpload } from "@/features/admin/hooks/use-video-upload";
import type { VideoTarget } from "@/features/admin/services/admin-catalog.client";
import type { VideoDoc } from "@/features/catalog/schemas/catalog.schema";

const PERCENT = 100;

type VideoUploaderProps = {
  target: VideoTarget;
  /** Name kept with the uploaded video, e.g. "Neon Rain · E3". */
  title: string;
  video: VideoDoc | null | undefined;
};

/** Pick a file → uploads to Cloud Storage → encodes → marked ready in Firestore. */
export function VideoUploader({ target, title, video }: VideoUploaderProps) {
  const inputId = useId();
  const { state, start, cancel, canUpload } = useVideoUpload(target, video);
  // While the video encodes, the admin can still replace the file (e.g. if encoding stalls).
  const uploading = state.phase === "uploading";

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void start(file, title);
  };

  const interrupted = video?.status === "uploading" && state.phase === "idle";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <VideoStatus video={video} />
        {uploading ? (
          <Button variant="glass" size="sm" onClick={cancel}>
            Cancel
          </Button>
        ) : (
          <>
            <input
              id={inputId}
              type="file"
              accept="video/*"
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
          </>
        )}
      </div>

      {state.phase === "uploading" ? (
        <ProgressBar value={state.progress * PERCENT} label="Upload progress" />
      ) : null}
      {state.phase === "processing" ? (
        <p role="status" className="text-xs text-soft">
          Encoding 360p–1080p… {Math.round(state.progress * PERCENT)}%
        </p>
      ) : null}
      {state.phase === "error" ? (
        <p role="alert" className="text-xs text-danger">
          {state.message}
        </p>
      ) : null}
      {interrupted ? (
        <p className="text-xs text-soft">The last upload was interrupted. Choose the file again.</p>
      ) : null}
      {!canUpload ? (
        <p className="text-xs text-muted">Uploads aren’t set up yet (see the notice above).</p>
      ) : null}
    </div>
  );
}
