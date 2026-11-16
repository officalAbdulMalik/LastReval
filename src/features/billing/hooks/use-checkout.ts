"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { getIdToken } from "@/features/auth/services/auth.client";
import {
  openBillingPortalAction,
  startCheckoutAction,
} from "@/features/billing/actions/billing.actions";
import type { PlanId } from "@/features/billing/plans";
import { ROUTES } from "@/lib/constants";
import type { ActionResult } from "@/types/action-result";

type Pending = PlanId | "portal" | null;

/** Sends the viewer to Stripe: Checkout to buy a pass, or the billing portal to manage one. */
export function useCheckout() {
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useAuth();
  const [pending, setPending] = useState<Pending>(null);
  const [error, setError] = useState<string | null>(null);

  const go = async (
    key: Exclude<Pending, null>,
    request: (idToken: string) => Promise<ActionResult<string>>,
  ) => {
    if (status !== "signed-in") {
      // Passes belong to an account; come back here after signing in.
      router.push(`${ROUTES.signIn}?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setPending(key);
    setError(null);
    try {
      const result = await request(await getIdToken());
      if (!result.ok) {
        setError(result.error);
        setPending(null);
        return;
      }
      // Stripe-hosted pages live on stripe.com, so this is a full navigation.
      window.location.assign(result.data);
    } catch {
      setError("Something went wrong. Please try again.");
      setPending(null);
    }
  };

  return {
    pending,
    error,
    buy: (plan: PlanId) => go(plan, (idToken) => startCheckoutAction({ idToken, plan })),
    manage: () => go("portal", (idToken) => openBillingPortalAction({ idToken })),
  };
}
