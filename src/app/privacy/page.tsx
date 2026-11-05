import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-container";
import { LegalDocument } from "@/features/support/components/legal-document";
import { getPrivacyPolicy } from "@/features/support/services/support.service";

export const metadata: Metadata = { title: "Privacy policy" };

export default async function PrivacyPage() {
  const sections = await getPrivacyPolicy();

  return (
    <PageContainer eyebrow="Legal" title="Privacy policy">
      <LegalDocument updated="November 2026" sections={sections} />
    </PageContainer>
  );
}
