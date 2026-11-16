import type { Metadata } from "next";

import { ShortsManager } from "@/features/admin/components/shorts-manager";

export const metadata: Metadata = { title: "Shorts" };

export default function AdminShortsPage() {
  return <ShortsManager />;
}
