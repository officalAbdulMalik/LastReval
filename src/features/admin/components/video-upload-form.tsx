"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { TextareaField } from "@/components/ui/textarea-field";
import { UploadProgress } from "@/features/admin/components/upload-progress";
import { useUploadToSite } from "@/features/admin/hooks/use-upload-to-site";
import type { SiteDestination } from "@/features/admin/services/upload-publisher.client";
import {
  AGE_RATINGS,
  ageRatingSchema,
  GENRES,
  genreSchema,
} from "@/features/catalog/schemas/catalog.schema";
import {
  posterFileSchema,
  uploadMetadataSchema,
  videoFileSchema,
} from "@/features/streaming/schemas/stream-api.schema";
import type { StreamVideoType } from "@/features/streaming/types";

const TYPE_OPTIONS = [
  { value: "film", label: "Film" },
  { value: "episode", label: "Episode of a series" },
  { value: "teaser", label: "Short / teaser (always free)" },
] as const;

/** A title from the admin catalogue, for the series and Short pickers. */
export type TitleOption = {
  id: string;
  title: string;
  format: "series" | "film";
  published: boolean;
};

type VideoUploadFormProps = {
  titles: readonly TitleOption[];
  /** Called when a new video appears on the streaming API, and again once it's ready. */
  onChanged: () => void;
};

type FieldErrors = Partial<Record<"file" | "title" | "seriesId" | "showId" | "poster", string>>;

function isType(value: string): value is StreamVideoType {
  return TYPE_OPTIONS.some((option) => option.value === value);
}

function positiveInt(value: FormDataEntryValue | null): number | undefined {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : undefined;
}

function text(form: FormData, name: string): string {
  return String(form.get(name) ?? "").trim();
}

/** Where a valid form's upload goes on the site, or null to keep it in the library only. */
function destinationOf(form: FormData, type: StreamVideoType): SiteDestination | null {
  if (form.get("publish") !== "on") return null;
  if (type === "film") {
    return {
      kind: "film",
      genre: genreSchema.catch("Drama").parse(form.get("genre")),
      ageRating: ageRatingSchema.catch("All").parse(form.get("ageRating")),
    };
  }
  if (type === "episode") {
    return {
      kind: "episode",
      showId: text(form, "seriesId"),
      season: positiveInt(form.get("season")) ?? 1,
    };
  }
  return { kind: "short", showId: text(form, "showId") };
}

/** Uploads a video to the streaming API and, by default, publishes it on the site when ready. */
export function VideoUploadForm({ titles, onChanged }: VideoUploadFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [type, setType] = useState<StreamVideoType>("film");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [draftSeries, setDraftSeries] = useState<string | null>(null);
  const { upload, site, posterError, start, reset } = useUploadToSite(onChanged);
  const isUploading = upload.state.phase === "uploading";
  const isProcessing = upload.state.phase === "processing";
  const series = titles.filter((item) => item.format === "series");

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next: FieldErrors = {};

    const file = videoFileSchema.safeParse(form.get("file"));
    if (!file.success) next.file = file.error.issues[0]?.message;

    const posterValue = form.get("poster");
    const posterFile =
      posterValue instanceof File && posterValue.size > 0
        ? posterFileSchema.safeParse(posterValue)
        : null;
    if (posterFile && !posterFile.success) next.poster = posterFile.error.issues[0]?.message;

    const metadata = uploadMetadataSchema.safeParse({
      title: form.get("title"),
      description: text(form, "description") || undefined,
      type,
      seriesId: type === "episode" ? text(form, "seriesId") || undefined : undefined,
      seasonNumber: type === "episode" ? positiveInt(form.get("season")) : undefined,
      episodeNumber: type === "episode" ? positiveInt(form.get("episode")) : undefined,
      isFree: type === "teaser" ? true : form.get("isFree") === "on",
    });
    if (!metadata.success) {
      for (const issue of metadata.error.issues) {
        const key = issue.path[0];
        if (key === "title" || key === "seriesId") next[key] = issue.message;
      }
    }
    const destination = destinationOf(form, type);
    if (destination?.kind === "short" && !destination.showId) {
      next.showId = "Choose the title this Short promotes.";
    }

    setErrors(next);
    if (!file.success || !metadata.success || Object.keys(next).length > 0) return;
    const chosenSeries = destination?.kind === "episode" ? destination.showId : null;
    setDraftSeries(
      chosenSeries && !series.find((item) => item.id === chosenSeries)?.published
        ? chosenSeries
        : null,
    );
    start(file.data, metadata.data, destination, posterFile?.success ? posterFile.data : null);
  };

  const startAnother = () => {
    formRef.current?.reset();
    setType("film");
    setDraftSeries(null);
    reset();
  };

  const isDone = ["completed", "failed", "error"].includes(upload.state.phase);
  const failedIds = upload.state.phase === "failed" ? upload.state.ids : null;

  return (
    <section
      aria-labelledby="upload-heading"
      className="flex flex-col gap-5 rounded-3xl border border-line bg-surface p-5 sm:p-6"
    >
      <div>
        <h2 id="upload-heading" className="font-display text-2xl font-bold">
          Upload a video
        </h2>
        <p className="mt-1 text-sm text-soft">
          It goes on the site by itself as soon as processing finishes.
        </p>
      </div>

      <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-4 md:grid-cols-2">
        <fieldset disabled={isUploading || isProcessing} className="contents">
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label htmlFor="video-file" className="text-sm font-semibold text-bright">
              Video file (up to 10 GB)
            </label>
            <input
              id="video-file"
              name="file"
              type="file"
              accept="video/*,.mp4,.mov,.mkv,.webm,.avi"
              aria-invalid={errors.file ? true : undefined}
              aria-describedby={errors.file ? "video-file-error" : undefined}
              className="text-sm file:mr-3 file:h-10 file:rounded-full file:border-0 file:bg-accent file:px-4 file:font-bold file:text-accent-foreground"
            />
            {errors.file ? (
              <p id="video-file-error" className="text-sm text-danger">
                {errors.file}
              </p>
            ) : null}
          </div>

          <TextField label="Title" name="title" required error={errors.title} />
          <SelectField
            label="Type"
            name="type"
            value={type}
            onChange={(event) => {
              if (isType(event.target.value)) setType(event.target.value);
            }}
            options={TYPE_OPTIONS}
          />

          {type === "film" ? (
            <>
              <SelectField
                label="Genre"
                name="genre"
                defaultValue="Drama"
                options={GENRES.map((genre) => ({ value: genre, label: genre }))}
              />
              <SelectField
                label="Age rating"
                name="ageRating"
                defaultValue="All"
                options={AGE_RATINGS.map((rating) => ({ value: rating, label: rating }))}
              />
            </>
          ) : null}

          {type === "episode" ? (
            <>
              <SelectField
                label="Series"
                name="seriesId"
                defaultValue=""
                error={errors.seriesId}
                options={[
                  { value: "", label: series.length ? "Choose a series" : "No series yet" },
                  ...series.map((item) => ({ value: item.id, label: item.title })),
                ]}
              />
              <div className="grid grid-cols-2 gap-4">
                <TextField label="Season" name="season" type="number" min={1} defaultValue={1} />
                <TextField
                  label="Episode (optional)"
                  name="episode"
                  type="number"
                  min={1}
                  placeholder="Next"
                />
              </div>
            </>
          ) : null}

          {type === "teaser" ? (
            <SelectField
              label="Promotes"
              name="showId"
              defaultValue=""
              error={errors.showId}
              options={[
                { value: "", label: titles.length ? "Choose a title" : "No titles yet" },
                ...titles.map((item) => ({ value: item.id, label: item.title })),
              ]}
            />
          ) : null}

          <div className="md:col-span-2">
            <TextareaField label="Description (optional)" name="description" rows={3} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="poster-file" className="text-sm font-semibold text-bright">
              Custom poster (optional, JPG/PNG/WebP up to 10 MB)
            </label>
            <input
              id="poster-file"
              name="poster"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-invalid={errors.poster ? true : undefined}
              aria-describedby={errors.poster ? "poster-file-error" : undefined}
              className="text-sm file:mr-3 file:h-10 file:rounded-full file:border file:border-line-strong file:bg-transparent file:px-4 file:font-bold file:text-foreground"
            />
            {errors.poster ? (
              <p id="poster-file-error" className="text-sm text-danger">
                {errors.poster}
              </p>
            ) : (
              <p className="text-xs text-muted">Without one, a frame from the video is used.</p>
            )}
          </div>

          <div className="flex flex-col gap-3 self-end">
            <label className="flex items-center gap-3 text-sm font-semibold">
              <input
                type="checkbox"
                name="publish"
                defaultChecked
                className="size-5 accent-accent"
              />
              Publish on the site when ready
            </label>
            <label className="flex items-center gap-3 text-sm font-semibold">
              <input
                // Teasers are always free; remounting resets the box when the type changes.
                key={type === "teaser" ? "teaser" : "paid"}
                type="checkbox"
                name="isFree"
                disabled={type === "teaser"}
                defaultChecked={type === "teaser"}
                className="size-5 accent-accent"
              />
              Free to watch without a pass
            </label>
          </div>

          <div className="flex flex-wrap gap-3 md:col-span-2">
            {isDone ? (
              <Button variant="glass" onClick={startAnother}>
                Upload another
              </Button>
            ) : (
              <Button type="submit" disabled={isUploading || isProcessing}>
                {isUploading ? "Uploading…" : isProcessing ? "Processing…" : "Upload"}
              </Button>
            )}
          </div>
        </fieldset>
      </form>

      <UploadProgress
        state={upload.state}
        onCancel={upload.cancel}
        onRetry={failedIds ? () => void upload.retry(failedIds) : null}
      />
      {site.phase === "published" ? (
        <p role="status" className="text-sm font-bold text-accent">
          Published on the site.{" "}
          <Link href={site.href} className="underline underline-offset-4">
            View it
          </Link>
          {draftSeries ? " Its series is still a draft: publish the series to show it." : null}
        </p>
      ) : null}
      {site.phase === "error" ? (
        <p role="alert" className="text-sm text-danger">
          {site.message}
        </p>
      ) : null}
      {posterError ? (
        <p role="alert" className="text-sm text-danger">
          {posterError}
        </p>
      ) : null}
    </section>
  );
}
