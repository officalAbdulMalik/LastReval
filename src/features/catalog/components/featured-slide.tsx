import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Icon } from "@/components/ui/icon";
import { ShowLength } from "@/features/catalog/components/show-length";
import type { FeaturedShow } from "@/features/catalog/types";
import { ROUTES } from "@/lib/constants";

type FeaturedSlideProps = {
  featured: FeaturedShow;
};

/** Text and actions for one hero slide. */
export function FeaturedSlide({ featured }: FeaturedSlideProps) {
  const { show, label, synopsis } = featured;

  return (
    <div className="flex max-w-2xl flex-col gap-5 px-4 sm:px-8 lg:px-14">
      <div className="flex flex-wrap items-center gap-2.5 text-sm font-semibold text-bright">
        <Badge>{label}</Badge>
        <span className="rounded-md border border-foreground/40 px-1.5 py-0.5 text-xs font-bold">
          {show.ageRating}
        </span>
        <span>
          {show.year} · {show.genre} · <ShowLength show={show} />
        </span>
      </div>

      <h1 className="font-display text-6xl leading-none font-extrabold tracking-tighter text-balance drop-shadow-lg sm:text-7xl lg:text-8xl">
        {show.title}
      </h1>

      <p className="max-w-lg text-lg leading-relaxed text-bright">{synopsis}</p>

      <div className="flex flex-wrap items-center gap-3">
        <ButtonLink href={`${ROUTES.watch}/${show.id}`} size="lg">
          <Icon name="play" className="size-5" />
          Play
        </ButtonLink>
        <ButtonLink href={`${ROUTES.title}/${show.id}`} size="lg" variant="glass">
          <Icon name="info" className="size-5" />
          More info
        </ButtonLink>
        <ButtonLink
          href={`${ROUTES.myList}?add=${show.id}`}
          aria-label={`Add ${show.title} to My List`}
          variant="glass"
          size="icon-lg"
        >
          <Icon name="plus" className="size-5" />
        </ButtonLink>
      </div>
    </div>
  );
}
