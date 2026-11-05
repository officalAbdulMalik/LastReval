import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getViewer } from "@/features/account/services/viewer.service";
import { BrowseSection } from "@/features/catalog/components/browse-section";
import { ContinueWatchingRow } from "@/features/catalog/components/continue-watching-row";
import { FeaturedHero } from "@/features/catalog/components/featured-hero";
import { GenreNav } from "@/features/catalog/components/genre-nav";
import { SpotlightBanner } from "@/features/catalog/components/spotlight-banner";
import { TopTenRow } from "@/features/catalog/components/top-ten-row";
import {
  getAllShows,
  getBrowseGenres,
  getContinueWatching,
  getFeaturedShows,
  getSpotlight,
  getTopTen,
} from "@/features/catalog/services/catalog.service";
import { ROUTES } from "@/lib/constants";

export default async function HomePage() {
  const [viewer, featured, genres, topTen, continueWatching, allShows, spotlight] =
    await Promise.all([
      getViewer(),
      getFeaturedShows(),
      getBrowseGenres(),
      getTopTen(),
      getContinueWatching(),
      getAllShows(),
      getSpotlight(),
    ]);

  return (
    <div className="relative">
      <SiteHeader viewer={viewer} currentPath={ROUTES.home} />
      <FeaturedHero featured={featured} />

      <main className="mx-auto flex w-full max-w-360 flex-col gap-20 px-4 pb-24 sm:px-8 lg:px-14">
        <div className="relative -mt-8">
          <GenreNav genres={genres} />
        </div>
        <div className="reveal">
          <TopTenRow shows={topTen} />
        </div>
        <div className="reveal">
          <ContinueWatchingRow items={continueWatching} />
        </div>
        <div className="reveal">
          <BrowseSection shows={allShows} genres={genres} />
        </div>
        <div className="reveal">
          <SpotlightBanner spotlight={spotlight} />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
