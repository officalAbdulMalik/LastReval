import { ButtonLink } from "@/components/ui/button-link";
import { Icon } from "@/components/ui/icon";
import { EpisodeList } from "@/features/catalog/components/episode-list";
import { ShowCard } from "@/features/catalog/components/show-card";
import { ShowMeta } from "@/features/catalog/components/show-meta";
import { ShowRow } from "@/features/catalog/components/show-row";
import { ShowScene } from "@/features/catalog/components/show-scene";
import type { WatchData } from "@/features/catalog/services/catalog.service";
import { MyListButton } from "@/features/library/components/my-list-button";
import { WatchPlayer } from "@/features/library/components/watch-player";
import { CommentSection } from "@/features/social/components/comment-section";
import { ROUTES } from "@/lib/constants";
import { formatRuntime } from "@/lib/format-duration";

type WatchViewProps = {
  data: WatchData;
};

/** Player with title info and comments; episodes (or similar films) beside it; more below. */
export function WatchView({ data }: WatchViewProps) {
  const { show, episodes, episode, video, related } = data;
  const nextEpisode = episode
    ? episodes.find((item) => item.number === episode.number + 1)
    : undefined;

  const subtitle = episode
    ? `Episode ${episode.number} · ${episode.title}`
    : show.format === "film"
      ? `Film · ${formatRuntime(show.runtimeMinutes)}`
      : undefined;

  return (
    <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-10 px-4 pt-24 pb-24 sm:gap-14 sm:px-8 md:pt-36 lg:px-14">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <WatchPlayer
            showId={show.id}
            episode={episode?.number ?? 0}
            title={show.title}
            subtitle={subtitle}
            src={video.url}
            durationSeconds={video.durationSeconds}
            credit={video.credit}
            poster={<ShowScene art={show.art} imageUrl={show.backdropUrl} frame="wide" />}
            next={
              nextEpisode
                ? {
                    href: `${ROUTES.watch}/${show.id}/${nextEpisode.number}`,
                    label: `E${nextEpisode.number} · ${nextEpisode.title}`,
                  }
                : undefined
            }
          />

          <div className="flex flex-col gap-4">
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
              {show.title}
              {episode ? (
                <span className="mt-1 block text-base font-bold text-soft sm:text-xl">
                  E{episode.number} · {episode.title}
                </span>
              ) : null}
            </h1>
            <ShowMeta show={show} />
            <p className="max-w-3xl leading-relaxed text-bright sm:text-lg">{show.synopsis}</p>
            <div className="flex flex-wrap gap-3">
              <MyListButton showId={show.id} title={show.title} />
              <ButtonLink href={`${ROUTES.title}/${show.id}`} variant="glass">
                <Icon name="info" className="size-4" />
                Details
              </ButtonLink>
            </div>
          </div>
        </div>

        <aside aria-labelledby="watch-side-heading" className="flex min-w-0 flex-col gap-4">
          <h2 id="watch-side-heading" className="font-display text-xl font-bold">
            {show.format === "series" ? `Episodes (${episodes.length})` : "You might also like"}
          </h2>
          {show.format === "series" ? (
            <div className="scrollbar-none max-h-120 overflow-y-auto pr-1 lg:max-h-200">
              <EpisodeList show={show} episodes={episodes} currentEpisode={episode?.number} />
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-4">
              {related.slice(0, 4).map((item) => (
                <li key={item.id}>
                  <ShowCard show={item} />
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      <div className="max-w-3xl">
        <CommentSection showId={show.id} />
      </div>

      <ShowRow id="more-like-this" title="More like this" shows={related} />
    </main>
  );
}
