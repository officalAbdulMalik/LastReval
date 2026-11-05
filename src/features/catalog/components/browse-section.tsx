import { BrowseFilter, type BrowseItem } from "@/features/catalog/components/browse-filter";
import { ShowCard } from "@/features/catalog/components/show-card";
import type { Genre, Show } from "@/features/catalog/types";

type BrowseSectionProps = {
  shows: Show[];
  genres: readonly Genre[];
};

export function BrowseSection({ shows, genres }: BrowseSectionProps) {
  if (shows.length === 0) return null;

  const items: BrowseItem[] = shows.map((show) => ({
    id: show.id,
    genre: show.genre,
    year: show.year,
    rating: show.rating,
    viewCount: show.viewCount,
    format: show.format,
    card: <ShowCard show={show} />,
  }));

  return (
    <section id="browse" aria-labelledby="browse-heading" className="scroll-mt-28">
      <div className="mb-6 text-center">
        <p className="mb-2 text-sm font-bold tracking-widest text-accent uppercase">
          New &amp; Popular
        </p>
        <h2
          id="browse-heading"
          className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
        >
          Find your next obsession
        </h2>
      </div>
      <BrowseFilter items={items} genres={genres} />
    </section>
  );
}
