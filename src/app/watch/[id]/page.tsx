import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageSkeleton } from "@/components/layout/page-skeleton";
import { WatchView } from "@/features/catalog/components/watch-view";
import { getAllShows, getWatchData } from "@/features/catalog/services/catalog.service";
import { STATIC_PARAM_PLACEHOLDER } from "@/lib/constants";

type Params = PageProps<"/watch/[id]">["params"];

export async function generateStaticParams() {
  const shows = await getAllShows();
  return shows.length > 0
    ? shows.map((show) => ({ id: show.id }))
    : [{ id: STATIC_PARAM_PLACEHOLDER }];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const data = await getWatchData(id);
  return { title: data ? `Watch ${data.show.title}` : "Not found" };
}

async function WatchContent({ params }: { params: Params }) {
  const { id } = await params;
  const data = await getWatchData(id);
  if (!data) notFound();

  return <WatchView data={data} />;
}

/** Plays a film, or the first episode of a series. */
export default function WatchPage({ params }: PageProps<"/watch/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <WatchContent params={params} />
    </Suspense>
  );
}
