import { FeaturedSlide } from "@/features/catalog/components/featured-slide";
import { HeroCarousel } from "@/features/catalog/components/hero-carousel";
import { ShowScene } from "@/features/catalog/components/show-scene";
import type { FeaturedShow } from "@/features/catalog/types";

type FeaturedHeroProps = {
  featured: FeaturedShow[];
};

export function FeaturedHero({ featured }: FeaturedHeroProps) {
  const slides = featured.map((item) => ({
    id: item.show.id,
    title: item.show.title,
    background: (
      <>
        {/* Wide art on desktop; a tall crop keeps the subject in view on phones. */}
        <div className="absolute inset-0 hidden sm:block">
          <ShowScene art={item.show.art} imageUrl={item.show.backdropUrl} frame="wide" />
        </div>
        <div className="absolute inset-0 sm:hidden">
          <ShowScene art={item.show.art} imageUrl={item.show.backdropUrl} frame="tall" />
        </div>
      </>
    ),
    content: <FeaturedSlide featured={item} />,
  }));

  return <HeroCarousel slides={slides} />;
}
