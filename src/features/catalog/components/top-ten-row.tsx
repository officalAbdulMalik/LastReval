import Link from "next/link";

import { ScrollRow } from "@/components/ui/scroll-row";
import { SectionHeader } from "@/components/ui/section-header";
import { HighlightBadge } from "@/features/catalog/components/highlight-badge";
import { PosterArt } from "@/features/catalog/components/poster-art";
import type { RankedShow } from "@/features/catalog/types";
import { ROUTES } from "@/lib/constants";

type TopTenRowProps = {
  shows: RankedShow[];
};

export function TopTenRow({ shows }: TopTenRowProps) {
  if (shows.length === 0) return null;

  return (
    <section id="explore" aria-labelledby="top-ten-heading" className="scroll-mt-8">
      <SectionHeader
        id="top-ten-heading"
        title="Top 10 this week"
        linkLabel="See all"
        linkHref={`${ROUTES.browse}?sort=top`}
      />
      <ScrollRow className="gap-1">
        {shows.map(({ rank, show }) => (
          <li key={show.id} className="shrink-0">
            <Link
              href={`${ROUTES.watch}/${show.id}`}
              className="group flex items-end rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <span
                aria-hidden="true"
                className="-mr-4 font-display text-9xl leading-none font-extrabold tracking-tighter text-outline transition-colors duration-300 group-hover:text-outline-accent"
              >
                {rank}
              </span>
              <PosterArt
                art={show.art}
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
