import { PageContainer } from "@/components/layout/page-container";
import { ShowRow } from "@/features/catalog/components/show-row";
import { TopTenRow } from "@/features/catalog/components/top-ten-row";
import type { Genre, Show } from "@/features/catalog/types";

type CatalogPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  shows: Show[];
  genres: readonly Genre[];
};

/** Series / Films page: a ranked row, then one row per genre that has titles. */
export function CatalogPage({ eyebrow, title, description, shows, genres }: CatalogPageProps) {
  const ranked = shows.slice(0, 6).map((show, index) => ({ rank: index + 1, show }));
  const genreRows = genres
    .map((genre) => ({ genre, items: shows.filter((show) => show.genre === genre) }))
    .filter((row) => row.items.length > 0);

  return (
    <PageContainer eyebrow={eyebrow} title={title} description={description} className="gap-16">
      <TopTenRow shows={ranked} heading={`Top ${title.toLowerCase()} this week`} />
      <ShowRow
        id="all"
        title={`All ${title.toLowerCase()}`}
        shows={shows.toSorted((a, b) => b.year - a.year)}
      />
      {genreRows.map(({ genre, items }) => (
        <div key={genre} className="reveal">
          <ShowRow id={genre.toLowerCase()} title={genre} shows={items} />
        </div>
      ))}
    </PageContainer>
  );
}
