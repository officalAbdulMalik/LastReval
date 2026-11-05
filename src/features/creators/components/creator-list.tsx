import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { SectionHeader } from "@/components/ui/section-header";
import type { Creator } from "@/features/creators/types";
import { ROUTES } from "@/lib/constants";

type CreatorListProps = {
  creators: readonly Creator[];
};

export function CreatorList({ creators }: CreatorListProps) {
  if (creators.length === 0) return null;

  return (
    <section aria-labelledby="creators-heading">
      <SectionHeader
        id="creators-heading"
        title="Creators to follow"
        linkLabel="Discover"
        linkHref={ROUTES.creators}
      />
      <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {creators.map((creator) => (
          <li
            key={creator.id}
            className="flex items-center gap-3 rounded-full border border-line bg-surface p-3.5"
          >
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full font-display font-extrabold text-foreground"
              style={{ backgroundColor: creator.avatarColor }}
            >
              {creator.initials}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-sm font-bold">{creator.name}</span>
              <span className="text-xs text-soft">{creator.followers} followers</span>
            </span>
            <Link
              href={`${ROUTES.creators}/${creator.id}`}
              aria-label={`Follow ${creator.name}`}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-inverse text-inverse-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Icon name="plus" className="size-4" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
