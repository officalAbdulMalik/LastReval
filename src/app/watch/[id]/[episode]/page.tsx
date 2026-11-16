import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageSkeleton } from "@/components/layout/page-skeleton";
import { WatchView } from "@/features/catalog/components/watch-view";
import {
  getAllShows,
  getEpisodes,
  getWatchData,
} from "@/features/catalog/services/catalog.service";
import { STATIC_PARAM_PLACEHOLDER } from "@/lib/constants";

type Params = PageProps<"/watch/[id]/[episode]">["params"];

export async function generateStaticParams() {
  const shows = await getAllShows();
  const params = await Promise.all(
    shows.map(async (show) =>
      (await getEpisodes(show)).map((episode) => ({
        id: show.id,
        episode: String(episode.number),
      })),
    ),
  );
  const all = params.flat();
  return all.length > 0 ? all : [{ id: STATIC_PARAM_PLACEHOLDER, episode: "1" }];
}

async function load(params: Params) {
  const { id, episode } = await params;
  const episodeNumber = Number(episode);
  return Number.isInteger(episodeNumber) ? getWatchData(id, episodeNumber) : undefined;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const data = await load(params);
  if (!data?.episode) return { title: "Not found" };
  return { title: `${data.show.title} · E${data.episode.number} ${data.episode.title}` };
}

async function WatchEpisodeContent({ params }: { params: Params }) {
  const data = await load(params);
  if (!data?.episode) notFound();

  return <WatchView data={data} />;
}

export default function WatchEpisodePage({ params }: PageProps<"/watch/[id]/[episode]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <WatchEpisodeContent params={params} />
    </Suspense>
  );
}
