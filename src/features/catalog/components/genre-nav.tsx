import Link from "next/link";

import type { Genre } from "@/features/catalog/types";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

type GenreNavProps = {
  genres: readonly Genre[];
};

const CHIP_CLASSES =
  "flex h-11 shrink-0 items-center rounded-full border border-line px-5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function GenreNav({ genres }: GenreNavProps) {
  return (
    <nav aria-label="Genres">
      <ul className="-mx-4 scrollbar-none flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <li>
          <Link
            href={ROUTES.browse}
            aria-current="page"
            className={cn(CHIP_CLASSES, "bg-inverse text-inverse-foreground")}
          >
            All
          </Link>
        </li>
        {genres.map((genre) => (
          <li key={genre}>
            <Link
              href={`${ROUTES.browse}?genre=${encodeURIComponent(genre.toLowerCase())}`}
              className={cn(CHIP_CLASSES, "bg-surface text-bright hover:border-line-strong")}
            >
              {genre}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
