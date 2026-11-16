import type { Metadata } from "next";

import { ShowScene } from "@/features/catalog/components/show-scene";
import { ShortsFeed, type ShortItem } from "@/features/catalog/components/shorts-feed";
import { getShorts } from "@/features/catalog/services/catalog.service";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Shorts",
  description: "Quick vertical clips from your favourite LastReveal series and films.",
};

export default async function ShortsPage() {
  const shorts = await getShorts();

  const items: ShortItem[] = shorts.map((short) => ({
    id: short.id,
    title: short.show.title,
    caption: short.caption,
    showId: short.show.id,
    creator: short.show.creator,
    videoUrl: short.videoUrl,
    watchHref: `${ROUTES.watch}/${short.show.id}`,
    scene: <ShowScene art={short.show.art} imageUrl={short.show.backdropUrl} frame="tall" />,
  }));

  return (
    <main className="flex-1">
      <h1 className="sr-only">Shorts</h1>
      <ShortsFeed shorts={items} />
    </main>
  );
}
