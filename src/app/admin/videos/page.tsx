import type { Metadata } from "next";

import { VideoLibrary } from "@/features/admin/components/video-library";

// Depends on the signed-in account and the streaming API, so navigations may wait for it.
export const instant = false;

export const metadata: Metadata = { title: "Videos" };

export default function AdminVideosPage() {
  return <VideoLibrary />;
}
