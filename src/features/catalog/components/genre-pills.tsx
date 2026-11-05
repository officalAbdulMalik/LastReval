import { Icon } from "@/components/ui/icon";
import type { Genre } from "@/features/catalog/types";
import { cn } from "@/lib/utils";

const PILL =
  "flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const ON = "border-accent bg-accent text-accent-foreground";
const OFF = "border-line bg-surface text-bright hover:border-line-strong";

type GenrePillsProps = {
  genres: readonly Genre[];
  selected: ReadonlySet<Genre>;
  onToggle: (genre: Genre) => void;
  onClear: () => void;
};

/** Multi-select genre toggles; "All genres" is on when nothing is selected. */
export function GenrePills({ genres, selected, onToggle, onClear }: GenrePillsProps) {
  return (
    <div className="-mx-4 scrollbar-none flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
      <button
        type="button"
        aria-pressed={selected.size === 0}
        onClick={onClear}
        className={cn(PILL, selected.size === 0 ? ON : OFF)}
      >
        All genres
      </button>
      {genres.map((genre) => {
        const isOn = selected.has(genre);
        return (
          <button
            key={genre}
            type="button"
            aria-pressed={isOn}
            onClick={() => onToggle(genre)}
            className={cn(PILL, isOn ? ON : OFF)}
          >
            {isOn ? <Icon name="check" className="size-3.5" /> : null}
            {genre}
          </button>
        );
      })}
    </div>
  );
}
