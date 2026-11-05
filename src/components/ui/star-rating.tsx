import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

const MAX_STARS = 5;

type StarRatingProps = {
  /** 0–5; rounded to the nearest whole star for display. */
  value: number;
  className?: string;
};

export function StarRating({ value, className }: StarRatingProps) {
  const filled = Math.round(Math.min(MAX_STARS, Math.max(0, value)));

  return (
    <span
      role="img"
      aria-label={`Rated ${value} out of ${MAX_STARS}`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {Array.from({ length: MAX_STARS }, (_, index) => (
        <Icon
          key={index}
          name={index < filled ? "star-filled" : "star"}
          className={cn("size-4", index < filled ? "text-accent" : "text-muted")}
        />
      ))}
    </span>
  );
}
