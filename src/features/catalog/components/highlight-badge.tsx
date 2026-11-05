import { Badge } from "@/components/ui/badge";
import type { Highlight } from "@/features/catalog/types";

type HighlightBadgeProps = {
  highlight?: Highlight;
};

/** "New" / "New episodes" tag in a poster's top-left corner. */
export function HighlightBadge({ highlight }: HighlightBadgeProps) {
  if (!highlight) return null;

  return <Badge className="absolute top-3 left-3">{highlight}</Badge>;
}
