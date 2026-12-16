import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-container";
import { getAllShows, getVideoIndex } from "@/features/catalog/services/catalog.service";
import { MyListView } from "@/features/library/components/my-list-view";

export const metadata: Metadata = { title: "My List" };

export default async function MyListPage() {
  const [shows, videoIndex] = await Promise.all([getAllShows(), getVideoIndex()]);

  return (
    <PageContainer
      eyebrow="Your library"
      title="My List"
      description="Everything you’ve saved to watch later, plus what you’re in the middle of."
    >
      <MyListView shows={shows} videoIndex={videoIndex} />
    </PageContainer>
  );
}
