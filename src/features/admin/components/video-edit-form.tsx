"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { TextareaField } from "@/components/ui/textarea-field";
import { videoPatchSchema } from "@/features/streaming/schemas/stream-api.schema";
import { updateVideo } from "@/features/streaming/services/stream-api.client";
import type { StreamVideo } from "@/features/streaming/types";

type VideoEditFormProps = {
  video: StreamVideo;
  onSaved: (video: StreamVideo) => void;
};

function positiveInt(value: FormDataEntryValue | null): number | undefined {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : undefined;
}

/** Edits a video's title, description, free flag and (episodes) its place in the series. */
export function VideoEditForm({ video, onSaved }: VideoEditFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEpisode = video.type === "episode";

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const patch = videoPatchSchema.safeParse({
      title: form.get("title"),
      description: String(form.get("description") ?? ""),
      // Teasers are always free.
      isFree: video.type === "teaser" ? undefined : form.get("isFree") === "on",
      seasonNumber: isEpisode ? positiveInt(form.get("season")) : undefined,
      episodeNumber: isEpisode ? positiveInt(form.get("episode")) : undefined,
    });
    if (!patch.success) {
      setError(patch.error.issues[0]?.message ?? "Check the fields and try again.");
      return;
    }
    setIsSaving(true);
    setError(null);
    updateVideo(video.id, patch.data)
      .then(onSaved, (err: unknown) =>
        setError(err instanceof Error ? err.message : "That didn’t save. Try again."),
      )
      .finally(() => setIsSaving(false));
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <TextField label="Title" name="title" defaultValue={video.title} required />
      <TextareaField
        label="Description"
        name="description"
        rows={3}
        defaultValue={video.description ?? ""}
      />
      {isEpisode ? (
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="Season"
            name="season"
            type="number"
            min={1}
            defaultValue={video.seasonNumber ?? 1}
          />
          <TextField
            label="Episode"
            name="episode"
            type="number"
            min={1}
            defaultValue={video.episodeNumber ?? ""}
          />
        </div>
      ) : null}
      {video.type === "teaser" ? (
        <p className="text-sm text-soft">Teasers are always free.</p>
      ) : (
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            name="isFree"
            defaultChecked={video.isFree}
            className="size-5 accent-accent"
          />
          Free to watch without a pass
        </label>
      )}
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={isSaving} className="self-start">
        {isSaving ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
