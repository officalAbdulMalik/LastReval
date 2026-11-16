import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageSkeleton } from "@/components/layout/page-skeleton";
import { EpisodeList } from "@/features/catalog/components/episode-list";
import { ShowRow } from "@/features/catalog/components/show-row";
import { TitleDetails } from "@/features/catalog/components/title-details";
import { TitleHero } from "@/features/catalog/components/title-hero";
import { getAllShows, getWatchData } from "@/features/catalog/services/catalog.service";
import { STATIC_PARAM_PLACEHOLDER } from "@/lib/constants";
import { CommentSection } from "@/features/social/components/comment-section";

type Params = PageProps<"/title/[id]">["params"];

export async function generateStaticParams() {
  const shows = await getAllShows();
  return shows.length > 0
    ? shows.map((show) => ({ id: show.id }))
    : [{ id: STATIC_PARAM_PLACEHOLDER }];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const data = await getWatchData(id);
  return data
    ? { title: data.show.title, description: data.show.synopsis }
    : { title: "Not found" };
}

async function TitleContent({ params }: { params: Params }) {
  const { id } = await params;
  const data = await getWatchData(id);
  if (!data) notFound();

  const { show, episodes, related } = data;

  return (
    <>
      <TitleHero show={show} />
      <main className="mx-auto flex w-full max-w-360 flex-col gap-16 px-4 pb-24 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-14 lg:col-span-2">
            {episodes.length > 0 ? (
              <section aria-labelledby="episodes-heading">
                <h2
                  id="episodes-heading"
                  className="mb-5 font-display text-2xl font-bold tracking-tight sm:text-3xl"
                >
                  Episodes <span className="text-soft">({episodes.length})</span>
                </h2>
                <EpisodeList show={show} episodes={episodes} />
              </section>
            ) : null}
            <CommentSection showId={show.id} />
          </div>
          <div className="min-w-0">
            <TitleDetails show={show} />
          </div>
        </div>
        <ShowRow id="more-like-this" title="More like this" shows={related} />
      </main>
    </>
  );
}

/** Title details: what "More info" and every poster opens. */
export default function TitlePage({ params }: PageProps<"/title/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TitleContent params={params} />
    </Suspense>
  );
}
