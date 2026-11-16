import type { TitleFormValues } from "@/features/admin/schemas/title-form.schema";
import type { ShowArt } from "@/features/catalog/types";
import type { ShowDoc } from "@/features/catalog/schemas/catalog.schema";

/** Drawn artwork for new titles, shown until a background image is uploaded. */
const DEFAULT_ART: ShowArt = {
  scene: "landscape",
  landscape: "city",
  palette: { light: "#E4FF8A", mid: "#6B8F1F", deep: "#16210A" },
};

const MAX_INITIALS = 2;

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, MAX_INITIALS)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

/** Applies the form to an existing title, or builds a new unpublished one. */
export function showFromForm(values: TitleFormValues, existing?: ShowDoc): ShowDoc {
  return {
    ...(existing ?? {
      viewCount: 0,
      art: DEFAULT_ART,
      backdropUrl: null,
      published: false,
      episodeCount: 0,
      video: null,
      mediaCredit: null,
    }),
    title: values.title,
    synopsis: values.synopsis,
    format: values.format,
    genre: values.genre,
    ageRating: values.ageRating,
    year: values.year,
    rating: values.rating,
    creator: { name: values.creatorName, initials: initialsOf(values.creatorName) },
    highlight: values.highlight === "" ? null : values.highlight,
    featuredLabel: values.featuredLabel === "" ? null : values.featuredLabel,
    featuredOrder: values.featuredLabel === "" ? null : (values.featuredOrder ?? 1),
    topRank: values.topRank,
    spotlight: values.spotlight,
    runtimeMinutes: values.format === "film" ? values.runtimeMinutes : null,
  };
}
