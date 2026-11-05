import { ButtonLink } from "@/components/ui/button-link";
import { Icon } from "@/components/ui/icon";
import { StarRating } from "@/components/ui/star-rating";
import { Tabs } from "@/components/ui/tabs";
import { ShowLength } from "@/features/catalog/components/show-length";
import { ShowScene } from "@/features/catalog/components/show-scene";
import type { SpotlightShow } from "@/features/catalog/types";
import { ROUTES } from "@/lib/constants";

type SpotlightBannerProps = {
  spotlight: SpotlightShow;
};

/** Large cinematic feature card with overview, episodes and reviews tabs. */
export function SpotlightBanner({ spotlight }: SpotlightBannerProps) {
  const { show, synopsis, episodes, reviews } = spotlight;

  const tabs = [
    {
      id: "overview",
      label: "Overview",
      content: (
        <div className="flex flex-col gap-3">
          <p className="max-w-xl text-base leading-relaxed text-bright sm:text-lg">{synopsis}</p>
          <p className="text-sm text-soft">
            Created by <span className="font-semibold text-foreground">{show.creator.name}</span> ·{" "}
            {show.genre}
          </p>
        </div>
      ),
    },
    {
      id: "episodes",
      label: "Episodes",
      content: (
        <ol className="flex max-w-xl flex-col gap-2">
          {episodes.map((episode) => (
            <li
              key={episode.number}
              className="flex items-center gap-4 rounded-xl border border-foreground/10 bg-background/40 px-4 py-3 backdrop-blur-sm"
            >
              <span className="font-display text-lg font-extrabold text-accent">
                {episode.number}
              </span>
              <span className="flex-1 font-semibold">{episode.title}</span>
              <span className="text-sm text-soft">{episode.duration}</span>
            </li>
          ))}
        </ol>
      ),
    },
    {
      id: "reviews",
      label: "Reviews",
      content: (
        <ul className="flex max-w-xl flex-col gap-3">
          {reviews.map((review) => (
            <li key={review.author} className="flex flex-col gap-1.5">
              <StarRating value={review.rating} />
              <p className="text-bright">“{review.text}”</p>
              <p className="text-sm text-soft">{review.author}</p>
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <section
      aria-labelledby="spotlight-heading"
      className="relative isolate overflow-hidden rounded-4xl border border-line"
    >
      <div data-playing="" className="absolute inset-0 -z-10">
        <div className="absolute inset-0 hidden sm:block">
          <ShowScene art={show.art} frame="wide" />
        </div>
        <div className="absolute inset-0 sm:hidden">
          <ShowScene art={show.art} frame="tall" />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/70 via-40% to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-background/90 via-transparent to-transparent"
      />

      <div className="flex min-h-130 flex-col justify-end gap-5 p-6 sm:p-12">
        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-bright">
          <span className="rounded-md border-2 border-accent px-2 py-0.5 font-extrabold text-accent">
            {show.ageRating}
          </span>
          <span>{show.year}</span>
          <span aria-hidden="true" className="h-4 w-px bg-foreground/30" />
          <span>
            <ShowLength show={show} />
          </span>
          <span aria-hidden="true" className="h-4 w-px bg-foreground/30" />
          <StarRating value={show.rating} />
        </div>

        <h2
          id="spotlight-heading"
          className="font-display text-5xl leading-none font-extrabold tracking-tighter sm:text-7xl"
        >
          {show.title}
        </h2>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Tabs label={`About ${show.title}`} tabs={tabs} className="max-w-xl flex-1" />
          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink href={`${ROUTES.watch}/${show.id}`} size="lg">
              <Icon name="play" className="size-5" />
              Play
            </ButtonLink>
            <ButtonLink href={`${ROUTES.myList}?add=${show.id}`} size="lg" variant="glass">
              <Icon name="plus" className="size-5" />
              My List
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
