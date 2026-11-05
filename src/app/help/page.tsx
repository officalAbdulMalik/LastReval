import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-container";
import { Icon } from "@/components/ui/icon";
import { FaqList } from "@/features/support/components/faq-list";
import { getFaqGroups } from "@/features/support/services/support.service";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata: Metadata = { title: "Help centre" };

export default async function HelpPage() {
  const groups = await getFaqGroups();

  return (
    <PageContainer
      eyebrow="Help centre"
      title="How can we help?"
      description="Answers to the most common questions about watching, plans and your account."
    >
      <div className="grid gap-12 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FaqList groups={groups} />
        </div>
        <aside
          id="contact"
          aria-labelledby="contact-heading"
          className="flex h-fit scroll-mt-32 flex-col gap-4 rounded-3xl border border-line bg-surface p-6 lg:sticky lg:top-32"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Icon name="comment" className="size-5" />
          </span>
          <h2 id="contact-heading" className="font-display text-xl font-bold">
            Still need help?
          </h2>
          <p className="text-soft">Our support team usually replies within one working day.</p>
          <a
            href={`mailto:${SITE_CONFIG.supportEmail}`}
            className="flex h-12 items-center justify-center rounded-full bg-accent font-extrabold text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Email {SITE_CONFIG.supportEmail}
          </a>
        </aside>
      </div>
    </PageContainer>
  );
}
