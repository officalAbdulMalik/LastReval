import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-container";
import { AccountView } from "@/features/auth/components/account-view";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <PageContainer eyebrow="Account" title="Your account">
      <AccountView />
    </PageContainer>
  );
}
