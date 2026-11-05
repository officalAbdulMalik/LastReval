import type { Metadata } from "next";
import { Suspense } from "react";

import { PageContainer } from "@/components/layout/page-container";
import { Icon } from "@/components/ui/icon";
import { SearchResults } from "@/features/catalog/components/search-results";
import { searchQuerySchema } from "@/features/catalog/schemas/search.schema";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = { title: "Search" };

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const parsed = searchQuerySchema.safeParse(await searchParams);
  const query = parsed.success ? parsed.data.q : "";

  return (
    <>
      <form action={ROUTES.search} role="search" className="max-w-2xl">
        <label htmlFor="search-query" className="sr-only">
          Search titles, genres or creators
        </label>
        <div className="flex items-center gap-3 rounded-full border border-line-strong bg-surface py-1.5 pr-1.5 pl-5 focus-within:border-accent">
          <Icon name="search" className="size-5 text-soft" />
          <input
            id="search-query"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Titles, genres, creators…"
            className="h-12 min-w-0 flex-1 bg-transparent text-lg font-medium placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            className="h-12 rounded-full bg-accent px-6 font-extrabold text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Search
          </button>
        </div>
      </form>
      <SearchResults query={query} />
    </>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <PageContainer eyebrow="Search" title="What do you feel like watching?">
      <Suspense fallback={<p className="text-soft">Loading results…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}
