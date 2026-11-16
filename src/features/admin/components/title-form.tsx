"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { TextareaField } from "@/components/ui/textarea-field";
import { titleFormSchema, type TitleFormValues } from "@/features/admin/schemas/title-form.schema";
import {
  AGE_RATINGS,
  GENRES,
  HIGHLIGHTS,
  type ShowDoc,
} from "@/features/catalog/schemas/catalog.schema";

const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

const FORMAT_OPTIONS = [
  { value: "series", label: "Series (episodes)" },
  { value: "film", label: "Film (one video)" },
];
const HIGHLIGHT_OPTIONS = [{ value: "", label: "None" }, ...toOptions(HIGHLIGHTS)];

type TitleFormProps = {
  initial?: ShowDoc;
  submitLabel: string;
  onSubmit: (values: TitleFormValues) => Promise<void>;
};

/** Details of a title. The format can't change after creation, so episodes are never orphaned. */
export function TitleForm({ initial, submitLabel, onSubmit }: TitleFormProps) {
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = titleFormSchema.safeParse({
      ...Object.fromEntries([...form.entries()].map(([key, value]) => [key, String(value)])),
      format: initial?.format ?? form.get("format"),
      spotlight: form.get("spotlight") === "on",
    });
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(
          parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
        ),
      );
      return;
    }
    setErrors({});
    setPending(true);
    setFailed(false);
    try {
      await onSubmit(parsed.data);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={(event) => void handleSubmit(event)} noValidate className="flex flex-col gap-5">
      <TextField label="Title" name="title" defaultValue={initial?.title} error={errors.title} />
      <TextareaField
        label="Description"
        name="synopsis"
        defaultValue={initial?.synopsis}
        error={errors.synopsis}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Format"
          name="format"
          options={FORMAT_OPTIONS}
          defaultValue={initial?.format ?? "series"}
          disabled={Boolean(initial)}
        />
        <SelectField
          label="Genre"
          name="genre"
          options={toOptions(GENRES)}
          defaultValue={initial?.genre}
        />
        <SelectField
          label="Age rating"
          name="ageRating"
          options={toOptions(AGE_RATINGS)}
          defaultValue={initial?.ageRating ?? "13+"}
        />
        <TextField
          label="Year"
          name="year"
          inputMode="numeric"
          defaultValue={initial?.year ?? new Date().getFullYear()}
          error={errors.year}
        />
        <TextField
          label="Rating (0–5)"
          name="rating"
          inputMode="decimal"
          defaultValue={initial?.rating ?? 0}
          error={errors.rating}
        />
        <TextField
          label="Created by"
          name="creatorName"
          defaultValue={initial?.creator.name}
          error={errors.creatorName}
        />
        <TextField
          label="Film runtime (minutes)"
          name="runtimeMinutes"
          inputMode="numeric"
          defaultValue={initial?.runtimeMinutes ?? ""}
          error={errors.runtimeMinutes}
        />
        <SelectField
          label="Badge"
          name="highlight"
          options={HIGHLIGHT_OPTIONS}
          defaultValue={initial?.highlight ?? ""}
        />
      </div>

      <fieldset className="grid gap-5 rounded-2xl border border-line p-5 sm:grid-cols-3">
        <legend className="px-2 text-sm font-semibold text-bright">Home page</legend>
        <TextField
          label="Hero label (empty = not in hero)"
          name="featuredLabel"
          placeholder="e.g. Staff pick"
          defaultValue={initial?.featuredLabel ?? ""}
          error={errors.featuredLabel}
        />
        <TextField
          label="Hero position"
          name="featuredOrder"
          inputMode="numeric"
          defaultValue={initial?.featuredOrder ?? ""}
          error={errors.featuredOrder}
        />
        <TextField
          label="Top 10 rank"
          name="topRank"
          inputMode="numeric"
          defaultValue={initial?.topRank ?? ""}
          error={errors.topRank}
        />
        <label className="flex items-center gap-3 text-sm font-semibold text-bright sm:col-span-3">
          <input
            type="checkbox"
            name="spotlight"
            defaultChecked={initial?.spotlight ?? false}
            className="size-5 accent-accent"
          />
          Spotlight banner on the home page
        </label>
      </fieldset>

      {failed ? (
        <p role="alert" className="rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">
          Couldn’t save. Check your connection and try again.
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
