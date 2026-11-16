import type { PlanId } from "@/features/billing/plans";

/** A viewer's pass, as stored in `entitlements/{uid}`. */
export type Entitlement = {
  plan: PlanId;
  /** When access ends. A Monthly Pass moves this forward on every renewal. */
  expiresAt: Date;
  /** Monthly Pass only: the viewer cancelled, so it won't renew after `expiresAt`. */
  cancelAtPeriodEnd: boolean;
};

export type EntitlementState =
  | { status: "loading" }
  | { status: "none" }
  | { status: "active"; entitlement: Entitlement }
  | { status: "expired"; entitlement: Entitlement };

/** Free-preview seconds used in the current 24-hour window, shared by every video. */
export type PreviewUsage = {
  /** When the window began (ms since epoch); it lasts `PREVIEW_WINDOW_MS`. */
  windowStart: number;
  usedSeconds: number;
};
