"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { listAdminVideos } from "@/features/streaming/services/stream-api.client";
import type { StreamVideo, StreamVideoType } from "@/features/streaming/types";

const PICK_LIMIT = 100;

type ExistingVideoPickerProps = {
  type: StreamVideoType;
  /** Episodes: only videos of this series. */
  seriesId?: string;
  onPick: (video: StreamVideo) => Promise<void>;
};

type PickerState =
  | { status: "closed" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "open"; videos: StreamVideo[] };

function labelOf(video: StreamVideo): string {
  const episode =
    video.type === "episode" && video.episodeNumber
      ? `S${video.seasonNumber ?? 1} E${video.episodeNumber} · `
      : "";
  return `${episode}${video.title}`;
}

/** Links a ready video that's already on the streaming API, instead of uploading again. */
export function ExistingVideoPicker({ type, seriesId, onPick }: ExistingVideoPickerProps) {
  const [state, setState] = useState<PickerState>({ status: "closed" });
  const [selected, setSelected] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const open = async () => {
    setState({ status: "loading" });
    try {
      // Filtered admin lists can fail while the streaming API builds its indexes, so the
      // newest videos are fetched unfiltered and narrowed here.
      const page = await listAdminVideos({ limit: PICK_LIMIT });
      const videos = page.videos.filter(
        (video) =>
          video.status === "ready" &&
          video.type === type &&
          (seriesId === undefined || video.seriesId === seriesId),
      );
      setState({ status: "open", videos });
      setSelected(videos[0]?.id ?? "");
    } catch (error) {
      setState({
        status: "error",
        message: error instanceof Error ? error.message : "Couldn’t load videos.",
      });
    }
  };

  if (state.status === "closed" || state.status === "loading") {
    return (
      <Button
        variant="glass"
        size="sm"
        disabled={state.status === "loading"}
        onClick={() => void open()}
      >
        {state.status === "loading" ? "Loading…" : "Use an uploaded video"}
      </Button>
    );
  }

  if (state.status === "error") {
    return (
      <p role="alert" className="text-xs text-danger">
        {state.message}
      </p>
    );
  }

  if (state.videos.length === 0) {
    return (
      <p className="text-xs text-muted">No ready {type} videos on the streaming service yet.</p>
    );
  }

  const video = state.videos.find((item) => item.id === selected);
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <SelectField
        label="Uploaded video"
        value={selected}
        onChange={(event) => setSelected(event.target.value)}
        options={state.videos.map((item) => ({ value: item.id, label: labelOf(item) }))}
      />
      <Button
        size="sm"
        disabled={!video || isSaving}
        onClick={() => {
          if (!video) return;
          setIsSaving(true);
          void onPick(video)
            .then(() => setState({ status: "closed" }))
            .finally(() => setIsSaving(false));
        }}
      >
        {isSaving ? "Saving…" : "Use this video"}
      </Button>
    </div>
  );
}
