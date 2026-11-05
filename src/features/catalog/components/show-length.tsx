import type { Show } from "@/features/catalog/types";
import { formatRuntime } from "@/lib/format-duration";

type ShowLengthProps = {
  show: Show;
};

/** "12 episodes" for a series, "1h 42m" for a film. */
export function ShowLength({ show }: ShowLengthProps) {
  return (
    <>
      {show.format === "series"
        ? `${show.episodeCount} episodes`
        : formatRuntime(show.runtimeMinutes)}
    </>
  );
}
