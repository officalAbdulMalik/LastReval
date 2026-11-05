import { Badge } from "@/components/ui/badge";

type FreeBadgeProps = {
  freeEpisodes: number;
};

export function FreeBadge({ freeEpisodes }: FreeBadgeProps) {
  if (freeEpisodes <= 0) return null;

  return <Badge className="absolute top-3 left-3">{freeEpisodes} free</Badge>;
}
