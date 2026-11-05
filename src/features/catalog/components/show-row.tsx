import { ScrollRow } from "@/components/ui/scroll-row";
import { SectionHeader } from "@/components/ui/section-header";
import { ShowCard } from "@/features/catalog/components/show-card";
import type { Show } from "@/features/catalog/types";

type ShowRowProps = {
  id: string;
  title: string;
  shows: Show[];
  link?: { label: string; href: string };
};

/** Titled horizontal row of poster cards. */
export function ShowRow({ id, title, shows, link }: ShowRowProps) {
  if (shows.length === 0) return null;

  const headingId = `${id}-heading`;

  return (
    <section aria-labelledby={headingId}>
      <SectionHeader id={headingId} title={title} link={link} />
      <ScrollRow className="gap-4">
        {shows.map((show) => (
          <li key={show.id} className="w-40 shrink-0 sm:w-48">
            <ShowCard show={show} />
          </li>
        ))}
      </ScrollRow>
    </section>
  );
}
