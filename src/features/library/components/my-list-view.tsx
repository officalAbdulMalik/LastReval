"use client";

import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { ShowGrid } from "@/features/catalog/components/show-grid";
import type { Show, VideoIndex } from "@/features/catalog/types";
import { ContinueWatching } from "@/features/library/components/continue-watching";
import { useMyList } from "@/features/library/hooks/use-my-list";
import { ROUTES } from "@/lib/constants";

type MyListViewProps = {
  shows: Show[];
  videoIndex: VideoIndex;
};

export function MyListView({ shows, videoIndex }: MyListViewProps) {
  const { showIds, state } = useMyList();

  if (state === "signed-out") {
    return (
      <EmptyState
        icon="bookmark"
        title="Sign in to see your list"
        description="Save titles with “My List” and they’ll wait for you here on every device."
        action={<ButtonLink href={`${ROUTES.signIn}?next=${ROUTES.myList}`}>Sign in</ButtonLink>}
      />
    );
  }

  if (state === "loading") {
    return (
      <div
        role="status"
        aria-label="Loading your list"
        className="h-72 animate-pulse rounded-3xl bg-surface"
      />
    );
  }

  if (state === "error") {
    return (
      <EmptyState
        icon="info"
        title="We couldn’t load your list"
        description="Check your connection and refresh the page."
      />
    );
  }

  const byId = new Map(shows.map((show) => [show.id, show]));
  const saved = showIds.flatMap((id) => byId.get(id) ?? []);

  return (
    <div className="flex flex-col gap-16">
      <section aria-labelledby="saved-heading" className="flex flex-col gap-5">
        <h2
          id="saved-heading"
          className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
        >
          Saved <span className="text-soft">({saved.length})</span>
        </h2>
        {saved.length > 0 ? (
          <ShowGrid shows={saved} />
        ) : (
          <EmptyState
            icon="bookmark"
            title="Your list is empty"
            description="Tap “My List” on any title and it will wait for you here."
            action={<ButtonLink href={ROUTES.newAndPopular}>Find something to watch</ButtonLink>}
          />
        )}
      </section>
      <ContinueWatching shows={shows} videoIndex={videoIndex} />
    </div>
  );
}
