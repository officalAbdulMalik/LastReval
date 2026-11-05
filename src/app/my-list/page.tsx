import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-container";
import { getAllShows } from "@/features/catalog/services/catalog.service";
import { MyListView } from "@/features/library/components/my-list-view";

export const metadata: Metadata = { title: "My List" };

export default async function MyListPage() {
  const shows = await getAllShows();

  return (
    <PageContainer
      eyebrow="Your library"
      title="My List"
      description="Everything you’ve saved to watch later, plus what you’re in the middle of."
    >
      <MyListView shows={shows} />
    </PageContainer>
  );
}
