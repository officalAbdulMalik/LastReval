import Link from "next/link";

import { EmptyState } from "@/components/ui/empty-state";
import { ShowGrid } from "@/features/catalog/components/show-grid";
import {
  getAllShows,
  getBrowseGenres,
  getTopTen,
  searchShows,
} from "@/features/catalog/services/catalog.service";
import { ROUTES } from "@/lib/constants";

const POPULAR_LIMIT = 12;

type SearchResultsProps = {
  query: string;
};

/** Results for a query, or suggestions when there is no query yet. */
export async function SearchResults({ query }: SearchResultsProps) {
  if (!query) {
    const [genres, topTen, allShows] = await Promise.all([
      getBrowseGenres(),
      getTopTen(),
      getAllShows(),
    ]);
    // Until titles are ranked in the admin, suggest the catalogue instead of an empty section.
    const popular =
      topTen.length > 0 ? topTen.map((item) => item.show) : allShows.slice(0, POPULAR_LIMIT);
    return (
      <div className="flex flex-col gap-10">
        <section aria-labelledby="genres-heading" className="flex flex-col gap-4">
          <h2 id="genres-heading" className="font-display text-xl font-bold">
            Browse by genre
          </h2>
          <ul className="flex flex-wrap gap-2">
            {genres.map((genre) => (
              <li key={genre}>
                <Link
                  href={`${ROUTES.search}?q=${encodeURIComponent(genre)}`}
                  className="flex h-10 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-bright transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {genre}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="popular-heading" className="flex flex-col gap-5">
          <h2 id="popular-heading" className="font-display text-xl font-bold">
            Popular right now
          </h2>
          <ShowGrid shows={popular} />
        </section>
      </div>
    );
  }

  const results = await searchShows(query);

  return (
    <section aria-labelledby="results-heading" className="flex flex-col gap-5">
      <h2 id="results-heading" aria-live="polite" className="font-display text-xl font-bold">
        {results.length} {results.length === 1 ? "result" : "results"} for “{query}”
      </h2>
      {results.length > 0 ? (
        <ShowGrid shows={results} />
      ) : (
        <EmptyState
          icon="search"
          title="Nothing matches that yet"
          description="Try a different title, a genre like “Horror”, or a creator’s name."
        />
      )}
    </section>
  );
}
