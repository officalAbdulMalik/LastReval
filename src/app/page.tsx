import { EmptyState } from "@/components/ui/empty-state";
import { BrowseSection } from "@/features/catalog/components/browse-section";
import { FeaturedHero } from "@/features/catalog/components/featured-hero";
import { SpotlightBanner } from "@/features/catalog/components/spotlight-banner";
import { TopTenRow } from "@/features/catalog/components/top-ten-row";
import {
  getAllShows,
  getBrowseGenres,
  getFeaturedShows,
  getSpotlight,
  getTopTen,
  getVideoIndex,
} from "@/features/catalog/services/catalog.service";
import { ContinueWatching } from "@/features/library/components/continue-watching";
import { ROUTES } from "@/lib/constants";

export default async function HomePage() {
  const [featured, genres, topTen, allShows, spotlight, videoIndex] = await Promise.all([
    getFeaturedShows(),
    getBrowseGenres(),
    getTopTen(),
    getAllShows(),
    getSpotlight(),
    getVideoIndex(),
  ]);

  if (allShows.length === 0) {
    return (
      <main className="mx-auto w-full max-w-360 px-4 py-24 sm:px-8 lg:px-14">
        <h1 className="sr-only">LastReveal</h1>
        <EmptyState
          icon="film"
          title="New stories are on the way"
          description="Nothing has been published yet. Check back soon."
        />
      </main>
    );
  }

  return (
    <>
      {/* The hero carries the page heading; keep one when no titles are featured. */}
      {featured.length > 0 ? (
        <FeaturedHero featured={featured} />
      ) : (
        <h1 className="sr-only">LastReveal</h1>
      )}

      <main className="mx-auto flex w-full max-w-360 flex-col gap-16 px-4 pb-24 sm:gap-20 sm:px-8 lg:px-14">
        <ContinueWatching shows={allShows} videoIndex={videoIndex} />
        <BrowseSection shows={allShows} genres={genres} />
        {topTen.length > 0 ? (
          <div className="reveal">
            <TopTenRow shows={topTen} link={{ label: "See all", href: ROUTES.newAndPopular }} />
          </div>
        ) : null}
        {spotlight ? (
          <div className="reveal">
            <SpotlightBanner spotlight={spotlight} />
          </div>
        ) : null}
      </main>
    </>
  );
}
