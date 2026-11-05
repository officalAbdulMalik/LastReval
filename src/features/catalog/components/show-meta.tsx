import { StarRating } from "@/components/ui/star-rating";
import { ShowLength } from "@/features/catalog/components/show-length";
import type { Show } from "@/features/catalog/types";

type ShowMetaProps = {
  show: Show;
};

/** Age rating · year · genre · length · stars — the standard title info line. */
export function ShowMeta({ show }: ShowMetaProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-bright">
      <span className="rounded-md border-2 border-accent px-2 py-0.5 font-extrabold text-accent">
        {show.ageRating}
      </span>
      <span>{show.year}</span>
      <span aria-hidden="true" className="h-4 w-px bg-foreground/30" />
      <span>{show.genre}</span>
      <span aria-hidden="true" className="h-4 w-px bg-foreground/30" />
      <span>
        <ShowLength show={show} />
      </span>
      <span aria-hidden="true" className="h-4 w-px bg-foreground/30" />
      <StarRating value={show.rating} />
    </div>
  );
}
