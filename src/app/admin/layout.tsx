import type { Metadata } from "next";
import type { ReactNode } from "react";

import { PageContainer } from "@/components/layout/page-container";
import { AdminGate } from "@/features/admin/components/admin-gate";
import { AdminSessionProvider } from "@/features/admin/components/admin-session-provider";
import { imageStorageConfigured } from "@/features/admin/services/image-storage.service";

// The admin depends on the signed-in account and live Firestore data, so navigations into it
// are allowed to wait rather than render instantly from a prerendered shell.
export const instant = false;

export const metadata: Metadata = {
  title: { template: "%s · Admin", default: "Admin" },
  description: "Publish titles, episodes, Shorts and videos.",
  robots: { index: false, follow: false },
};

/** The admin area. Video features also need the streaming API's admin claim (see AdminSessionProvider). */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <PageContainer>
      <AdminSessionProvider imageUploadsEnabled={imageStorageConfigured}>
        <AdminGate>{children}</AdminGate>
      </AdminSessionProvider>
    </PageContainer>
  );
}
