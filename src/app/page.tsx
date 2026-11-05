import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getViewer } from "@/features/account/services/viewer.service";
import { ContinueWatchingRow } from "@/features/catalog/components/continue-watching-row";
import { FeaturedHero } from "@/features/catalog/components/featured-hero";
import { GenreNav } from "@/features/catalog/components/genre-nav";
import { ShowRow } from "@/features/catalog/components/show-row";
import { TopTenRow } from "@/features/catalog/components/top-ten-row";
import {
  getBrowseGenres,
  getContinueWatching,
  getFeaturedShow,
  getShowsByGenre,
  getTopTen,
} from "@/features/catalog/services/catalog.service";
import { CreatePanel } from "@/features/create/components/create-panel";
import { StudioPromo } from "@/features/create/components/studio-promo";
import { getCreationKinds } from "@/features/create/services/create.service";
import { CreatorList } from "@/features/creators/components/creator-list";
import { getSuggestedCreators } from "@/features/creators/services/creator.service";
import { ROUTES } from "@/lib/constants";

export default async function HomePage() {
  const [viewer, featured, genres, topTen, continueWatching, horror, creationKinds, creators] =
    await Promise.all([
      getViewer(),
      getFeaturedShow(),
      getBrowseGenres(),
      getTopTen(),
      getContinueWatching(),
      getShowsByGenre("Horror"),
      getCreationKinds(),
      getSuggestedCreators(),
    ]);

  return (
    <div className="relative">
      <SiteHeader viewer={viewer} currentPath={ROUTES.home} />
      <FeaturedHero featured={featured} />

      <main className="mx-auto flex w-full max-w-360 flex-col gap-16 px-4 pt-2 pb-18 sm:px-8 lg:px-14">
        <div className="relative -mt-6">
          <GenreNav genres={genres} />
        </div>
        <TopTenRow shows={topTen} />
        <CreatePanel kinds={creationKinds} />
        <ContinueWatchingRow items={continueWatching} />
        <ShowRow
          id="horror"
          title="Horror after dark"
          seeAllHref={`${ROUTES.browse}?genre=horror`}
          shows={horror}
        />
        <StudioPromo />
        <CreatorList creators={creators} />
      </main>

      <SiteFooter />
    </div>
  );
}
