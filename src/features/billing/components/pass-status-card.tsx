"use client";

import { ButtonLink } from "@/components/ui/button-link";
import { useCheckout } from "@/features/billing/hooks/use-checkout";
import { useEntitlement } from "@/features/billing/hooks/use-entitlement";
import { formatPassEnd } from "@/features/billing/format-pass-end";
import { PLANS } from "@/features/billing/plans";
import { ROUTES } from "@/lib/constants";

/** The viewer's pass on the Account page: what they have, when it ends, and how to change it. */
export function PassStatusCard() {
  const pass = useEntitlement();
  const checkout = useCheckout();

  if (pass.status === "loading") {
    return (
      <div
        role="status"
        aria-label="Loading your pass"
        className="h-36 animate-pulse rounded-3xl bg-surface"
      />
    );
  }

  const active = pass.status === "active" ? pass.entitlement : null;
  const isMonthly = active?.plan === "monthly";

  let detail: string;
  if (!active) {
    detail =
      pass.status === "expired"
        ? `Your ${PLANS[pass.entitlement.plan].name} ended ${formatPassEnd(pass.entitlement.expiresAt)}.`
        : "You’re watching free previews. Get a pass to unlock every film and episode.";
  } else if (isMonthly && active.cancelAtPeriodEnd) {
    detail = `Cancelled. You keep access until ${formatPassEnd(active.expiresAt)}.`;
  } else if (isMonthly) {
    detail = `Renews ${formatPassEnd(active.expiresAt)}.`;
  } else {
    detail = `Unlocked until ${formatPassEnd(active.expiresAt)}.`;
  }

  return (
    <section
      aria-labelledby="pass-heading"
      className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-line bg-surface p-6 sm:p-8"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm font-bold tracking-widest text-accent uppercase">Your pass</p>
        <h2 id="pass-heading" className="font-display text-2xl font-bold">
          {active ? PLANS[active.plan].name : "No pass"}
        </h2>
        <p className="text-soft">{detail}</p>
        {checkout.error ? (
          <p role="alert" className="text-sm text-danger">
            {checkout.error}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-3">
        {isMonthly ? (
          <button
            type="button"
            disabled={checkout.pending !== null}
            onClick={() => void checkout.manage()}
            className="h-11 rounded-full border border-line-strong px-5 text-sm font-bold transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
          >
            {checkout.pending === "portal" ? "Opening…" : "Manage subscription"}
          </button>
        ) : (
          <ButtonLink href={ROUTES.plans}>{active ? "Add more time" : "See passes"}</ButtonLink>
        )}
      </div>
    </section>
  );
}
