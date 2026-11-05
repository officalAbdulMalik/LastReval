import Link from "next/link";

import { ScrollRow } from "@/components/ui/scroll-row";
import { SectionHeader } from "@/components/ui/section-header";
import { FreeBadge } from "@/features/catalog/components/free-badge";
import { PosterArt } from "@/features/catalog/components/poster-art";
import type { Show } from "@/features/catalog/types";
import { ROUTES } from "@/lib/constants";

type ShowRowProps = {
  id: string;
  title: string;
  seeAllHref: string;
  shows: Show[];
};

/** A titled row of tall posters with creator and view count under each. */
export function ShowRow({ id, title, seeAllHref, shows }: ShowRowProps) {
  if (shows.length === 0) return null;

  const headingId = `${id}-heading`;

  return (
    <section aria-labelledby={headingId}>
      <SectionHeader id={headingId} title={title} linkLabel="See all" linkHref={seeAllHref} />
      <ScrollRow className="gap-4">
        {shows.map((show) => (
          <li key={show.id} className="w-44 shrink-0 sm:w-52">
            <Link
              href={`${ROUTES.watch}/${show.id}`}
              className="group flex flex-col gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <PosterArt art={show.art} sizes="208px" className="aspect-2/3 rounded-2xl">
                <FreeBadge freeEpisodes={show.freeEpisodes} />
                <span className="absolute inset-x-3.5 bottom-3.5 font-display text-lg leading-tight font-extrabold uppercase">
                  {show.title}
                </span>
              </PosterArt>
              <span className="flex items-center gap-2 text-sm text-soft">
                <span
                  aria-hidden="true"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-avatar text-xs font-bold text-foreground"
                >
                  {show.creator.initials}
                </span>
                {show.creator.name} · {show.views} views
              </span>
            </Link>
          </li>
        ))}
      </ScrollRow>
    </section>
  );
}
