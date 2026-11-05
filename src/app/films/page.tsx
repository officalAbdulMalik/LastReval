import type { Metadata } from "next";

import { CatalogPage } from "@/features/catalog/components/catalog-page";
import { getBrowseGenres, getShowsByFormat } from "@/features/catalog/services/catalog.service";

export const metadata: Metadata = {
  title: "Films",
  description: "Feature-length dramas, romance, action and horror films.",
};

export default async function FilmsPage() {
  const [shows, genres] = await Promise.all([getShowsByFormat("film"), getBrowseGenres()]);

  return (
    <CatalogPage
      eyebrow="Movie night"
      title="Films"
      description="Feature-length stories for when you want the whole thing in one sitting."
      shows={shows}
      genres={genres}
    />
  );
}
