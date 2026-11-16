"use server";

import { headers } from "next/headers";

import { checkoutInputSchema, portalInputSchema } from "@/features/billing/schemas/billing.schema";
import { BillingNotConfiguredError } from "@/features/billing/services/entitlement.service";
import {
  BillingError,
  createBillingPortal,
  createCheckout,
} from "@/features/billing/services/stripe.service";
import { viewerFromToken } from "@/features/billing/services/viewer.service";
import { ROUTES } from "@/lib/constants";
import type { ActionResult } from "@/types/action-result";

const INVALID_INPUT = "That request wasn’t valid. Reload the page and try again.";
const SIGN_IN_AGAIN = "Please sign in again to continue.";
const GENERIC_ERROR = "Something went wrong. Please try again.";

/** The site's own origin; Next.js already rejects Server Action calls from other origins. */
async function siteOrigin(): Promise<string | null> {
  const list = await headers();
  const origin = list.get("origin");
  if (origin) return origin;
  const host = list.get("host");
  return host ? `${list.get("x-forwarded-proto") ?? "https"}://${host}` : null;
}

function failure(error: unknown, context: string): ActionResult<never> {
  if (error instanceof BillingError) return { ok: false, error: error.message };
  if (error instanceof BillingNotConfiguredError) {
    return { ok: false, error: "Payments aren’t set up yet. Please try again later." };
  }
  console.error(context, error);
  return { ok: false, error: GENERIC_ERROR };
}

/** Opens Stripe Checkout for a pass. Returns the URL to send the viewer to. */
export async function startCheckoutAction(input: {
  idToken: string;
  plan: string;
}): Promise<ActionResult<string>> {
  const parsed = checkoutInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID_INPUT };
  const viewer = await viewerFromToken(parsed.data.idToken);
  if (!viewer) return { ok: false, error: SIGN_IN_AGAIN };
  const origin = await siteOrigin();
  if (!origin) return { ok: false, error: INVALID_INPUT };
  try {
    const url = await createCheckout({ ...viewer, plan: parsed.data.plan, origin });
    return { ok: true, data: url };
  } catch (error) {
    return failure(error, "Stripe checkout failed");
  }
}

/** Opens Stripe's billing portal (update card, cancel the Monthly Pass). */
export async function openBillingPortalAction(input: {
  idToken: string;
}): Promise<ActionResult<string>> {
  const parsed = portalInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID_INPUT };
  const viewer = await viewerFromToken(parsed.data.idToken);
  if (!viewer) return { ok: false, error: SIGN_IN_AGAIN };
  const origin = await siteOrigin();
  if (!origin) return { ok: false, error: INVALID_INPUT };
  try {
    return { ok: true, data: await createBillingPortal(viewer.uid, `${origin}${ROUTES.account}`) };
  } catch (error) {
    return failure(error, "Stripe billing portal failed");
  }
}
