import { ShowCard } from "@/features/catalog/components/show-card";
import type { Show } from "@/features/catalog/types";

type ShowGridProps = {
  shows: Show[];
};

export function ShowGrid({ shows }: ShowGridProps) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {shows.map((show) => (
        <li key={show.id}>
          <ShowCard show={show} />
        </li>
      ))}
    </ul>
  );
}
