"use client";

import { Icon } from "@/components/ui/icon";
import { useEntitlement } from "@/features/billing/hooks/use-entitlement";
import { PLANS } from "@/features/billing/plans";
import { formatPassEnd } from "@/features/billing/format-pass-end";

/** Tells a viewer who already has a pass what they have, so they don't buy twice. */
export function CurrentPassBanner() {
  const pass = useEntitlement();
  if (pass.status !== "active") return null;
  const { plan, expiresAt, cancelAtPeriodEnd } = pass.entitlement;
  const renews = plan === "monthly" && !cancelAtPeriodEnd;

  return (
    <p
      role="status"
      className="flex items-center gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-5 py-4 text-sm text-bright"
    >
      <Icon name="check" className="size-5 shrink-0 text-accent" />
      <span>
        You have the <strong>{PLANS[plan].name}</strong>. Everything is unlocked until{" "}
        {formatPassEnd(expiresAt)}
        {renews ? ", and it renews automatically." : "."}
      </span>
    </p>
  );
}
