import type { Metadata } from "next";

import { NewTitle } from "@/features/admin/components/new-title";

export const metadata: Metadata = { title: "New title" };

export default function NewTitlePage() {
  return <NewTitle />;
}
