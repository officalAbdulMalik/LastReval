import "server-only";

import { FieldValue, Timestamp } from "firebase-admin/firestore";

import { DAILY_PASS_MS, type PlanId } from "@/features/billing/plans";
import { getAdminFirestore } from "@/lib/firebase-admin";

// Passes live in `entitlements/{uid}`. Viewers may read their own; only this server writes.
// `billingSessions/{checkoutSessionId}` records which payments were already counted, because
// both the success page and Stripe's webhook report the same purchase.

const ENTITLEMENTS = "entitlements";
const BILLING_SESSIONS = "billingSessions";

export class BillingNotConfiguredError extends Error {
  constructor() {
    super("Firebase Admin isn't set up on the server.");
    this.name = "BillingNotConfiguredError";
  }
}

function db() {
  const firestore = getAdminFirestore();
  if (!firestore) throw new BillingNotConfiguredError();
  return firestore;
}

export type StoredEntitlement = {
  plan: PlanId;
  expiresAt: Date;
  cancelAtPeriodEnd: boolean;
  customerId: string | null;
  subscriptionId: string | null;
};

export async function readEntitlement(uid: string): Promise<StoredEntitlement | null> {
  const snapshot = await db().collection(ENTITLEMENTS).doc(uid).get();
  const data = snapshot.data();
  if (!data) return null;
  const expiresAt = data.expiresAt instanceof Timestamp ? data.expiresAt.toDate() : new Date(0);
  return {
    plan: data.plan === "monthly" ? "monthly" : "daily",
    expiresAt,
    cancelAtPeriodEnd: data.cancelAtPeriodEnd === true,
    customerId: typeof data.customerId === "string" ? data.customerId : null,
    subscriptionId: typeof data.subscriptionId === "string" ? data.subscriptionId : null,
  };
}

/** Remembers the viewer's Stripe customer so repeat purchases and the billing portal match up. */
export async function saveCustomerId(uid: string, customerId: string): Promise<void> {
  await db().collection(ENTITLEMENTS).doc(uid).set({ customerId }, { merge: true });
}

/**
 * Adds 24 hours to the viewer's access, from now or from the end of a pass they still have.
 * Counting is done once per checkout session, however many times it is reported.
 */
export async function grantDailyPass(input: {
  uid: string;
  sessionId: string;
  customerId: string | null;
}): Promise<Date> {
  const firestore = db();
  const entitlementRef = firestore.collection(ENTITLEMENTS).doc(input.uid);
  const sessionRef = firestore.collection(BILLING_SESSIONS).doc(input.sessionId);

  return firestore.runTransaction(async (transaction) => {
    const [session, current] = await Promise.all([
      transaction.get(sessionRef),
      transaction.get(entitlementRef),
    ]);
    const currentExpiry =
      current.get("expiresAt") instanceof Timestamp
        ? (current.get("expiresAt") as Timestamp).toDate()
        : new Date(0);
    if (session.exists) return currentExpiry;

    const start = Math.max(Date.now(), currentExpiry.getTime());
    const expiresAt = new Date(start + DAILY_PASS_MS);
    // An active Monthly Pass keeps its plan; the extra day only matters if it lapses.
    const keepMonthly = current.get("plan") === "monthly" && currentExpiry.getTime() > Date.now();
    transaction.set(
      entitlementRef,
      {
        plan: keepMonthly ? "monthly" : "daily",
        expiresAt: Timestamp.fromDate(expiresAt),
        cancelAtPeriodEnd: keepMonthly ? current.get("cancelAtPeriodEnd") === true : false,
        ...(input.customerId ? { customerId: input.customerId } : {}),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
    transaction.set(sessionRef, {
      uid: input.uid,
      plan: "daily",
      countedAt: FieldValue.serverTimestamp(),
    });
    return expiresAt;
  });
}

/** Mirrors a Monthly Pass subscription: access runs to the end of the paid period. */
export async function saveSubscription(input: {
  uid: string;
  subscriptionId: string;
  customerId: string;
  periodEnd: Date;
  cancelAtPeriodEnd: boolean;
  ended: boolean;
}): Promise<void> {
  const expiresAt = input.ended
    ? new Date(Math.min(Date.now(), input.periodEnd.getTime()))
    : input.periodEnd;
  await db()
    .collection(ENTITLEMENTS)
    .doc(input.uid)
    .set(
      {
        plan: "monthly",
        expiresAt: Timestamp.fromDate(expiresAt),
        cancelAtPeriodEnd: input.cancelAtPeriodEnd,
        customerId: input.customerId,
        subscriptionId: input.subscriptionId,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
}
