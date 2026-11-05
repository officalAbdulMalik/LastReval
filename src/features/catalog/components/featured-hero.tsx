import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Icon } from "@/components/ui/icon";
import type { FeaturedShow } from "@/features/catalog/types";
import { ROUTES } from "@/lib/constants";

type FeaturedHeroProps = {
  featured: FeaturedShow;
};

export function FeaturedHero({ featured }: FeaturedHeroProps) {
  const { show, label, synopsis } = featured;

  return (
    <section
      aria-labelledby="featured-title"
      className="relative flex min-h-180 flex-col justify-end overflow-hidden pt-52 md:pt-32"
      style={{ background: show.art.gradient }}
    >
      {show.art.image ? (
        <Image
          src={show.art.image}
          alt=""
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="object-cover object-right"
        />
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-r from-background via-background/90 via-30% to-transparent to-65%"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-64 bg-linear-to-b from-transparent to-background"
      />

      <div className="relative flex max-w-2xl flex-col gap-5 px-4 pb-18 sm:px-8 lg:px-14">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="accent">{label}</Badge>
          <span className="text-sm font-semibold text-bright">
            {show.genre} · {show.episodeCount} episodes · by {show.creator.name}
          </span>
        </div>

        <h1
          id="featured-title"
          className="font-display text-6xl leading-none font-extrabold tracking-tighter text-balance sm:text-7xl lg:text-8xl"
        >
          {show.title}
        </h1>

        <p className="max-w-lg text-lg leading-relaxed text-bright">{synopsis}</p>

        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink href={`${ROUTES.watch}/${show.id}`} size="lg">
            <Icon name="play" className="size-5" />
            Watch free
          </ButtonLink>
          <ButtonLink href={`${ROUTES.create}?remix=${show.id}`} size="lg" variant="glass">
            <Icon name="sparkle" className="size-5" />
            Remix with AI
          </ButtonLink>
          {show.freeEpisodes > 0 ? (
            <span className="text-sm font-semibold text-soft">
              Episodes 1–{show.freeEpisodes} free
            </span>
          ) : null}
        </div>
      </div>
    </section>
  );
}
