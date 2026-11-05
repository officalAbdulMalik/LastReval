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
} from "@/features/catalog/services/catalog.service";
import { ContinueWatching } from "@/features/library/components/continue-watching";
import { ROUTES } from "@/lib/constants";

export default async function HomePage() {
  const [featured, genres, topTen, allShows, spotlight] = await Promise.all([
    getFeaturedShows(),
    getBrowseGenres(),
    getTopTen(),
    getAllShows(),
    getSpotlight(),
  ]);

  return (
    <>
      <FeaturedHero featured={featured} />

      <main className="mx-auto flex w-full max-w-360 flex-col gap-16 px-4 pb-24 sm:gap-20 sm:px-8 lg:px-14">
        <ContinueWatching shows={allShows} />
        <BrowseSection shows={allShows} genres={genres} />
        <div className="reveal">
          <TopTenRow shows={topTen} link={{ label: "See all", href: ROUTES.newAndPopular }} />
        </div>
        <div className="reveal">
          <SpotlightBanner spotlight={spotlight} />
        </div>
      </main>
    </>
  );
}
