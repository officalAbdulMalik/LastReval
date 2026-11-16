import { ButtonLink } from "@/components/ui/button-link";
import { Icon } from "@/components/ui/icon";
import { HighlightBadge } from "@/features/catalog/components/highlight-badge";
import { ShowMeta } from "@/features/catalog/components/show-meta";
import { ShowScene } from "@/features/catalog/components/show-scene";
import type { Show } from "@/features/catalog/types";
import { MyListButton } from "@/features/library/components/my-list-button";
import { ROUTES } from "@/lib/constants";

type TitleHeroProps = {
  show: Show;
};

/** Full-bleed artwork with the title, info line, synopsis and main actions. */
export function TitleHero({ show }: TitleHeroProps) {
  return (
    <section
      aria-labelledby="title-heading"
      className="relative isolate flex min-h-180 flex-col justify-end overflow-hidden pt-40 lg:pt-32"
    >
      <div data-playing="" className="absolute inset-0 -z-10 motion-safe:animate-ken-burns">
        <div className="absolute inset-0 hidden sm:block">
          <ShowScene art={show.art} imageUrl={show.backdropUrl} frame="wide" />
        </div>
        <div className="absolute inset-0 sm:hidden">
          <ShowScene art={show.art} imageUrl={show.backdropUrl} frame="tall" />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/75 via-35% to-transparent to-75%"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-72 bg-linear-to-b from-transparent to-background"
      />

      <div className="flex max-w-3xl flex-col gap-5 px-4 pb-16 motion-safe:animate-fade-up sm:px-8 lg:px-14">
        {show.highlight ? (
          <span className="relative h-6">
            <HighlightBadge highlight={show.highlight} />
          </span>
        ) : null}
        <h1
          id="title-heading"
          className="font-display text-5xl leading-none font-extrabold tracking-tighter text-balance sm:text-7xl"
        >
          {show.title}
        </h1>
        <ShowMeta show={show} />
        <p className="max-w-2xl text-base leading-relaxed text-bright sm:text-lg">
          {show.synopsis}
        </p>
        <p className="text-sm text-soft">
          Created by <span className="font-semibold text-foreground">{show.creator.name}</span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink href={`${ROUTES.watch}/${show.id}`} size="lg">
            <Icon name="play" className="size-5" />
            {show.format === "series" ? "Play episode 1" : "Play"}
          </ButtonLink>
          <MyListButton showId={show.id} title={show.title} size="lg" />
        </div>
      </div>
    </section>
  );
}
