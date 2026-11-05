"use client";

import { useState, type ReactNode } from "react";

import { Icon, type IconName } from "@/components/ui/icon";
import { GenrePills } from "@/features/catalog/components/genre-pills";
import type { Genre, Show } from "@/features/catalog/types";
import { cn } from "@/lib/utils";

export type BrowseItem = {
  id: string;
  genre: Genre;
  format: Show["format"];
  year: number;
  rating: number;
  viewCount: number;
  card: ReactNode;
};

type SortMode = "trending" | "top-rated" | "new" | "films" | "series";

const MODES: readonly { id: SortMode; label: string; icon: IconName }[] = [
  { id: "trending", label: "Trending", icon: "trending" },
  { id: "top-rated", label: "Top rated", icon: "flame" },
  { id: "new", label: "New releases", icon: "clock" },
  { id: "films", label: "Films", icon: "film" },
  { id: "series", label: "Series", icon: "tv" },
];

const PAGE_SIZE = 12;

const byViews = (a: BrowseItem, b: BrowseItem) => b.viewCount - a.viewCount;

function applyMode(items: BrowseItem[], mode: SortMode): BrowseItem[] {
  switch (mode) {
    case "trending":
      return items.toSorted(byViews);
    case "top-rated":
      return items.toSorted((a, b) => b.rating - a.rating);
    case "new":
      return items.toSorted((a, b) => b.year - a.year || byViews(a, b));
    case "films":
      return items.filter((item) => item.format === "film").toSorted(byViews);
    case "series":
      return items.filter((item) => item.format === "series").toSorted(byViews);
  }
}

type BrowseFilterProps = {
  items: BrowseItem[];
  genres: readonly Genre[];
};

/** Sorts and filters server-rendered cards. Home-page preview only, so state stays local. */
export function BrowseFilter({ items, genres }: BrowseFilterProps) {
  const [mode, setMode] = useState<SortMode>("trending");
  const [selected, setSelected] = useState<ReadonlySet<Genre>>(new Set());
  const [limit, setLimit] = useState(PAGE_SIZE);

  const filtered = applyMode(items, mode).filter(
    (item) => selected.size === 0 || selected.has(item.genre),
  );
  const visible = filtered.slice(0, limit);

  const toggleGenre = (genre: Genre) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(genre)) next.delete(genre);
      else next.add(genre);
      return next;
    });
    setLimit(PAGE_SIZE);
  };

  const clearGenres = () => {
    setSelected(new Set());
    setLimit(PAGE_SIZE);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-5">
        <div className="-mx-4 scrollbar-none flex gap-1 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:justify-center sm:px-0">
          {MODES.map((item) => {
            const isActive = item.id === mode;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setMode(item.id);
                  setLimit(PAGE_SIZE);
                }}
                className={cn(
                  "relative flex h-12 shrink-0 items-center gap-2 px-5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-accent",
                  isActive ? "text-foreground" : "text-soft hover:text-foreground",
                )}
              >
                <Icon name={item.icon} className="size-4" />
                {item.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-4 -bottom-px h-0.5 rounded-full bg-accent transition-transform duration-300",
                    isActive ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </button>
            );
          })}
        </div>

        <GenrePills
          genres={genres}
          selected={selected}
          onToggle={toggleGenre}
          onClear={clearGenres}
        />
      </div>

      <p aria-live="polite" className="sr-only">
        {filtered.length} shows
      </p>

      {visible.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {visible.map((item) => (
            <li key={item.id} className="motion-safe:animate-fade-up">
              {item.card}
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-line py-16 text-center">
          <p className="text-lg font-semibold">No shows match these filters yet.</p>
          <button
            type="button"
            onClick={clearGenres}
            className="rounded-full border border-line-strong px-5 py-2.5 text-sm font-bold transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            Clear genres
          </button>
        </div>
      )}

      {filtered.length > visible.length ? (
        <button
          type="button"
          onClick={() => setLimit((current) => current + PAGE_SIZE)}
          className="flex h-13 items-center justify-center gap-2 rounded-2xl border border-line bg-surface font-bold transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Icon name="chevron-down" className="size-5" />
          Show more ({filtered.length - visible.length})
        </button>
      ) : null}
    </div>
  );
}
