import type { Metadata } from "next";
import { Suspense } from "react";

import { PageContainer } from "@/components/layout/page-container";
import { CheckoutCancelledNote } from "@/features/billing/components/checkout-cancelled-note";
import { CurrentPassBanner } from "@/features/billing/components/current-pass-banner";
import { PlanOptions } from "@/features/billing/components/plan-options";
import { freePreviewSeconds } from "@/lib/env";

export const metadata: Metadata = {
  title: "Plans",
  description:
    "Watch everything on LastReveal with a Daily Pass ($1.09) or a Monthly Pass ($19.99).",
};

const SECONDS_PER_MINUTE = 60;

function previewLabel(): string {
  const minutes = Math.round(freePreviewSeconds / SECONDS_PER_MINUTE);
  return minutes >= 1
    ? `${minutes} minute${minutes === 1 ? "" : "s"}`
    : `${freePreviewSeconds} seconds`;
}

export default function PlansPage() {
  const faq = [
    {
      q: "What can I watch for free?",
      a: `The first ${previewLabel()} of every film and episode, plus every Short. A pass unlocks everything in full.`,
    },
    {
      q: "What’s the difference between the passes?",
      a: "The Daily Pass is a one-off $1.09 for 24 hours and never renews. The Monthly Pass is $19.99 a month and renews automatically until you cancel.",
    },
    {
      q: "How do I cancel the Monthly Pass?",
      a: "Go to Account → Manage subscription. You keep access until the end of the month you’ve paid for.",
    },
    {
      q: "Is payment secure?",
      a: "Payments are handled by Stripe. We never see or store your card details.",
    },
  ];

  return (
    <PageContainer
      eyebrow="Plans"
      title="Pick your pass"
      description="Every film and every episode, unlocked. Choose a day or the whole month."
    >
      <div className="flex max-w-4xl flex-col gap-6">
        <Suspense fallback={null}>
          <CheckoutCancelledNote />
        </Suspense>
        <CurrentPassBanner />
        <PlanOptions />
      </div>

      <section aria-labelledby="plans-faq-heading" className="flex max-w-3xl flex-col gap-5">
        <h2 id="plans-faq-heading" className="font-display text-2xl font-bold tracking-tight">
          Questions
        </h2>
        <dl className="flex flex-col divide-y divide-line rounded-3xl border border-line bg-surface">
          {faq.map((item) => (
            <div key={item.q} className="flex flex-col gap-1 p-5 sm:p-6">
              <dt className="font-bold">{item.q}</dt>
              <dd className="text-soft">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </PageContainer>
  );
}
