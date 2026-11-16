import type { Metadata } from "next";
import { Suspense } from "react";

import { TitleEditor } from "@/features/admin/components/title-editor";

export const metadata: Metadata = { title: "Edit title" };

async function Editor({ params }: { params: PageProps<"/admin/titles/[id]">["params"] }) {
  const { id } = await params;
  return <TitleEditor showId={id} />;
}

export default function EditTitlePage({ params }: PageProps<"/admin/titles/[id]">) {
  return (
    <Suspense fallback={<p className="text-soft">Loading…</p>}>
      <Editor params={params} />
    </Suspense>
  );
}
