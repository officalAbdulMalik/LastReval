import { ShowLength } from "@/features/catalog/components/show-length";
import type { Show } from "@/features/catalog/types";
import { formatCount } from "@/lib/format-count";

type TitleDetailsProps = {
  show: Show;
};

/** Fact sheet for a title: format, genre, year, rating and who made it. */
export function TitleDetails({ show }: TitleDetailsProps) {
  const facts = [
    { term: "Format", value: show.format === "series" ? "Series" : "Film" },
    { term: show.format === "series" ? "Episodes" : "Runtime", value: <ShowLength show={show} /> },
    { term: "Genre", value: show.genre },
    { term: "Released", value: String(show.year) },
    { term: "Age rating", value: show.ageRating },
    { term: "Viewer rating", value: `${show.rating.toFixed(1)} / 5` },
    { term: "Views", value: formatCount(show.viewCount) },
    { term: "Created by", value: show.creator.name },
  ];

  return (
    <section aria-labelledby="details-heading" className="flex flex-col gap-5">
      <h2
        id="details-heading"
        className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
      >
        Details
      </h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
        {facts.map((fact) => (
          <div key={fact.term} className="rounded-2xl border border-line bg-surface p-4">
            <dt className="text-xs font-bold tracking-wide text-soft uppercase">{fact.term}</dt>
            <dd className="mt-1 font-display font-bold">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
