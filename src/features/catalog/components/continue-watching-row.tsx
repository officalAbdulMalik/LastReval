import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ScrollRow } from "@/components/ui/scroll-row";
import { SectionHeader } from "@/components/ui/section-header";
import { PosterArt } from "@/features/catalog/components/poster-art";
import type { ContinueWatchingItem } from "@/features/catalog/types";
import { ROUTES } from "@/lib/constants";

type ContinueWatchingRowProps = {
  items: ContinueWatchingItem[];
};

export function ContinueWatchingRow({ items }: ContinueWatchingRowProps) {
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="continue-heading">
      <SectionHeader id="continue-heading" title="Continue watching" />
      <ScrollRow className="gap-4">
        {items.map(({ show, episode, timeLeft, progress }) => (
          <li key={show.id} className="w-64 shrink-0 sm:w-85">
            <Link
              href={
                episode > 0 ? `${ROUTES.watch}/${show.id}/${episode}` : `${ROUTES.watch}/${show.id}`
              }
              className="group relative flex flex-col gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <PosterArt
                art={show.art}
                imageUrl={show.backdropUrl}
                frame="wide"
                playOnHover={false}
                className="aspect-video rounded-2xl"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 flex size-14 -translate-1/2 items-center justify-center rounded-full border border-foreground/25 bg-foreground/18 backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground"
                >
                  <Icon name="play" className="size-5" />
                </span>
                <ProgressBar
                  value={progress}
                  label={`${progress}% watched`}
                  className="absolute inset-x-3.5 bottom-3.5"
                />
              </PosterArt>
              <span className="flex justify-between gap-3">
                <span className="truncate font-bold">{show.title}</span>
                <span className="text-sm whitespace-nowrap text-soft">
                  {episode > 0 ? `Ep ${episode} · ` : ""}
                  {timeLeft} left
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ScrollRow>
    </section>
  );
}
