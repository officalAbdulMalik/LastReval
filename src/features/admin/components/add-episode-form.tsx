"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { saveEpisode } from "@/features/admin/services/admin-catalog.client";

const MAX_SEASON = 99;
const MAX_TITLE = 120;

type AddEpisodeFormProps = {
  showId: string;
  nextNumber: number;
  /** The newest season; new episodes go here unless "new season" is ticked. */
  latestSeason: number;
};

/** Adds an empty episode slot; its video is uploaded on its row. */
export function AddEpisodeForm({ showId, nextNumber, latestSeason }: AddEpisodeFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const title = String(form.get("title") ?? "").trim();
    const newSeason = form.get("newSeason") === "on";
    const season = newSeason ? latestSeason + 1 : latestSeason;
    if (!title || title.length > MAX_TITLE) {
      setError("Give the episode a title (up to 120 characters).");
      return;
    }
    if (season > MAX_SEASON) {
      setError("A title can have up to 99 seasons.");
      return;
    }
    setError(null);
    setPending(true);
    try {
      await saveEpisode(showId, {
        season,
        number: nextNumber,
        title,
        synopsis: "",
        durationSeconds: 0,
        video: null,
        published: false,
      });
      formElement.reset();
    } catch {
      setError("Couldn’t add the episode. Try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <form
      onSubmit={(event) => void onSubmit(event)}
      noValidate
      className="flex flex-col gap-4 rounded-2xl border border-dashed border-line-strong p-5"
    >
      <p className="text-sm font-semibold text-bright">
        Add episode {nextNumber} · Season {latestSeason}
      </p>
      <TextField label="Episode title" name="title" error={error ?? undefined} />
      <label className="flex items-center gap-3 text-sm text-bright">
        <input type="checkbox" name="newSeason" className="size-5 accent-accent" />
        Start season {latestSeason + 1} with this episode
      </label>
      <Button type="submit" size="sm" disabled={pending} className="w-fit">
        {pending ? "Adding…" : "Add episode"}
      </Button>
    </form>
  );
}
