import "server-only";

import Stripe from "stripe";

import { PLANS, type PlanId } from "@/features/billing/plans";
import {
  grantDailyPass,
  readEntitlement,
  saveCustomerId,
  saveSubscription,
} from "@/features/billing/services/entitlement.service";
import { stripeSecrets } from "@/lib/server-env";

const CURRENCY = "usd";
/** Stripe's error code for an ID that doesn't exist. */
const MISSING_RESOURCE = "resource_missing";
const SECONDS_TO_MS = 1000;
/** Subscription states in which the viewer has stopped paying for good. */
const ENDED_STATUSES: ReadonlySet<Stripe.Subscription.Status> = new Set([
  "canceled",
  "incomplete_expired",
  "unpaid",
]);

/** A failure whose message is safe to show the viewer. */
export class BillingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BillingError";
  }
}

/** The webhook call wasn't signed by Stripe (or was altered), so it must be ignored. */
export class InvalidWebhookSignatureError extends Error {
  constructor() {
    super("Invalid Stripe webhook signature.");
    this.name = "InvalidWebhookSignatureError";
  }
}

let client: Stripe | null = null;

function stripe(): Stripe {
  if (!stripeSecrets) throw new BillingError("Payments aren’t set up yet. Please try again later.");
  client ??= new Stripe(stripeSecrets.secretKey);
  return client;
}

function idOf(value: string | { id: string } | null): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

/** One Stripe customer per viewer, so receipts, renewals and the billing portal line up. */
async function customerFor(uid: string, email: string): Promise<string> {
  const existing = await readEntitlement(uid);
  if (existing?.customerId) return existing.customerId;
  const customer = await stripe().customers.create({ email, metadata: { uid } });
  await saveCustomerId(uid, customer.id);
  return customer.id;
}

/** Creates a Stripe-hosted checkout page for a pass and returns its URL. */
export async function createCheckout(input: {
  uid: string;
  email: string;
  plan: PlanId;
  origin: string;
}): Promise<string> {
  const current = await readEntitlement(input.uid);
  if (current?.plan === "monthly" && current.expiresAt.getTime() > Date.now()) {
    throw new BillingError("You already have the Monthly Pass, so everything is unlocked.");
  }

  const plan = PLANS[input.plan];
  const isMonthly = input.plan === "monthly";
  const metadata = { uid: input.uid, plan: input.plan };
  const session = await stripe().checkout.sessions.create({
    mode: isMonthly ? "subscription" : "payment",
    customer: await customerFor(input.uid, input.email),
    client_reference_id: input.uid,
    metadata,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: CURRENCY,
          unit_amount: plan.priceCents,
          product_data: { name: `LastReveal ${plan.name}`, description: plan.summary },
          ...(isMonthly ? { recurring: { interval: "month" as const } } : {}),
        },
      },
    ],
    ...(isMonthly ? { subscription_data: { metadata } } : { payment_intent_data: { metadata } }),
    success_url: `${input.origin}/plans/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.origin}/plans?checkout=cancelled`,
  });
  if (!session.url) throw new BillingError("Couldn’t open checkout. Please try again.");
  return session.url;
}

/** Keeps `entitlements/{uid}` in step with a Monthly Pass subscription. */
async function syncSubscription(subscription: Stripe.Subscription): Promise<void> {
  const uid = subscription.metadata.uid;
  const customerId = idOf(subscription.customer);
  if (!uid || !customerId) return;
  // Since Stripe API 2025-03-31 the billing period lives on each subscription item.
  const periodEnd = Math.max(...subscription.items.data.map((item) => item.current_period_end));
  await saveSubscription({
    uid,
    subscriptionId: subscription.id,
    customerId,
    periodEnd: new Date(periodEnd * SECONDS_TO_MS),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    ended: ENDED_STATUSES.has(subscription.status),
  });
}

export type FulfilledPass = { plan: PlanId; expiresAt: Date | null };

/**
 * The checkout session, or null when Stripe has none with this ID. The ID comes from the page
 * URL, so an unknown one is ordinary bad input, not a server fault.
 */
async function retrieveCheckout(sessionId: string): Promise<Stripe.Checkout.Session | null> {
  try {
    return await stripe().checkout.sessions.retrieve(sessionId, { expand: ["subscription"] });
  } catch (error) {
    if (
      error instanceof Stripe.errors.StripeInvalidRequestError &&
      error.code === MISSING_RESOURCE
    ) {
      return null;
    }
    throw error;
  }
}

/**
 * Records a completed checkout. Safe to call more than once for the same session: from the
 * success page (so the pass shows at once) and from the webhook (so it's never missed).
 */
export async function fulfillCheckout(sessionId: string): Promise<FulfilledPass | null> {
  const session = await retrieveCheckout(sessionId);
  if (!session) return null;
  const uid = session.metadata?.uid ?? session.client_reference_id;
  const plan = session.metadata?.plan;
  if (!uid || session.status !== "complete" || session.payment_status !== "paid") return null;

  if (plan === "monthly" && session.subscription && typeof session.subscription !== "string") {
    await syncSubscription(session.subscription);
    const end = Math.max(...session.subscription.items.data.map((item) => item.current_period_end));
    return { plan: "monthly", expiresAt: new Date(end * SECONDS_TO_MS) };
  }
  if (plan === "daily") {
    const expiresAt = await grantDailyPass({ uid, sessionId, customerId: idOf(session.customer) });
    return { plan: "daily", expiresAt };
  }
  return null;
}

/** Stripe's page where Monthly Pass holders update their card or cancel. */
export async function createBillingPortal(uid: string, returnUrl: string): Promise<string> {
  const entitlement = await readEntitlement(uid);
  if (!entitlement?.customerId) throw new BillingError("There’s no billing account yet.");
  const portal = await stripe().billingPortal.sessions.create({
    customer: entitlement.customerId,
    return_url: returnUrl,
  });
  return portal.url;
}

/** Verifies a webhook call really came from Stripe, then applies it. */
export async function handleWebhook(rawBody: string, signature: string): Promise<void> {
  if (!stripeSecrets?.webhookSecret) throw new BillingError("Webhook secret isn’t set.");
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(rawBody, signature, stripeSecrets.webhookSecret);
  } catch (error) {
    if (error instanceof Stripe.errors.StripeSignatureVerificationError) {
      throw new InvalidWebhookSignatureError();
    }
    throw error;
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await fulfillCheckout(event.data.object.id);
      return;
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await syncSubscription(event.data.object);
      return;
    case "invoice.paid": {
      // A renewal: move the pass on to the end of the newly paid month.
      const subscriptionId = idOf(
        event.data.object.parent?.subscription_details?.subscription ?? null,
      );
      if (subscriptionId)
        await syncSubscription(await stripe().subscriptions.retrieve(subscriptionId));
      return;
    }
    default:
      return;
  }
}
