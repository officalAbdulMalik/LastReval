import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-container";
import { LegalDocument } from "@/features/support/components/legal-document";
import { getTerms } from "@/features/support/services/support.service";

export const metadata: Metadata = { title: "Terms of use" };

export default async function TermsPage() {
  const sections = await getTerms();

  return (
    <PageContainer eyebrow="Legal" title="Terms of use">
      <LegalDocument updated="November 2026" sections={sections} />
    </PageContainer>
  );
}
