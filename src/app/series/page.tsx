import type { Metadata } from "next";

import { CatalogPage } from "@/features/catalog/components/catalog-page";
import { getBrowseGenres, getShowsByFormat } from "@/features/catalog/services/catalog.service";

export const metadata: Metadata = {
  title: "Series",
  description: "Binge-worthy short-episode dramas, mysteries, horror and more.",
};

export default async function SeriesPage() {
  const [shows, genres] = await Promise.all([getShowsByFormat("series"), getBrowseGenres()]);

  return (
    <CatalogPage
      eyebrow="Binge-worthy"
      title="Series"
      description="Short episodes, big stories. New episodes land every week."
      shows={shows}
      genres={genres}
    />
  );
}
