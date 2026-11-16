import Link from "next/link";

import { ScrollRow } from "@/components/ui/scroll-row";
import { SectionHeader } from "@/components/ui/section-header";
import { HighlightBadge } from "@/features/catalog/components/highlight-badge";
import { PosterArt } from "@/features/catalog/components/poster-art";
import type { RankedShow } from "@/features/catalog/types";
import { ROUTES } from "@/lib/constants";

type TopTenRowProps = {
  shows: RankedShow[];
  heading?: string;
  link?: { label: string; href: string };
};

export function TopTenRow({ shows, heading = "Top 10 this week", link }: TopTenRowProps) {
  if (shows.length === 0) return null;

  return (
    <section aria-labelledby="top-ten-heading">
      <SectionHeader id="top-ten-heading" title={heading} link={link} />
      <ScrollRow className="gap-1">
        {shows.map(({ rank, show }) => (
          <li key={show.id} className="shrink-0">
            <Link
              href={`${ROUTES.title}/${show.id}`}
              className="group flex items-end rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <span
                aria-hidden="true"
                className="mr-2 font-display text-8xl leading-none font-extrabold tracking-tighter text-outline transition-colors duration-300 group-hover:text-outline-accent sm:-mr-4 sm:text-9xl"
              >
                {rank}
              </span>
              <PosterArt
                art={show.art}
                imageUrl={show.backdropUrl}
                frame="tall"
                className="aspect-2/3 w-40 rounded-2xl sm:w-48"
              >
                <HighlightBadge highlight={show.highlight} />
                <span className="absolute inset-x-3.5 bottom-3.5 flex flex-col gap-1">
                  <span className="sr-only">Number {rank}: </span>
                  <span className="font-display text-lg leading-tight font-extrabold tracking-tight uppercase">
                    {show.title}
                  </span>
                  <span className="text-xs font-semibold text-bright">{show.genre}</span>
                </span>
              </PosterArt>
            </Link>
          </li>
        ))}
      </ScrollRow>
    </section>
  );
}
