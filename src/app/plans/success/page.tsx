import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageContainer } from "@/components/layout/page-container";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { PLANS } from "@/features/billing/plans";
import { checkoutSessionIdSchema } from "@/features/billing/schemas/billing.schema";
import { fulfillCheckout } from "@/features/billing/services/stripe.service";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Payment successful",
  robots: { index: false, follow: false },
};

type SuccessPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Stripe sends the viewer here after paying. Records the pass right away, then confirms it. */
export default function PlansSuccessPage({ searchParams }: SuccessPageProps) {
  return (
    <PageContainer>
      <h1 className="sr-only">Payment</h1>
      <Suspense
        fallback={
          <p role="status" className="text-soft">
            Confirming your payment…
          </p>
        }
      >
        <Confirmation searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}

async function Confirmation({ searchParams }: SuccessPageProps) {
  // Recording a payment reads the clock and Stripe, so it must never be prerendered.
  await connection();
  const { session_id: rawId } = await searchParams;
  const sessionId = checkoutSessionIdSchema.safeParse(rawId);
  const pass = sessionId.success
    ? await fulfillCheckout(sessionId.data).catch((error: unknown) => {
        console.error("Confirming checkout failed", error);
        return null;
      })
    : null;

  if (!pass) {
    return (
      <EmptyState
        icon="info"
        title="We couldn’t confirm this payment yet"
        description="If you were charged, your pass will appear on your Account page within a minute. If not, you can try again from Plans."
        action={<ButtonLink href={ROUTES.plans}>Back to Plans</ButtonLink>}
      />
    );
  }

  const plan = PLANS[pass.plan];
  return (
    <EmptyState
      icon="check"
      title={`Your ${plan.name} is active`}
      description={`Every film and episode is unlocked ${
        pass.plan === "monthly"
          ? "for the month, and it renews automatically until you cancel."
          : "for the next 24 hours."
      } A receipt is on its way to your email.`}
      action={<ButtonLink href={ROUTES.home}>Start watching</ButtonLink>}
    />
  );
}
