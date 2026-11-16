/** The two passes on sale. Prices are charged in US dollars, in cents. */
export const PLANS = {
  daily: {
    id: "daily",
    name: "Daily Pass",
    priceCents: 109,
    priceLabel: "$1.09",
    cadence: "for 24 hours",
    summary: "Everything, for one day. Pay once, no renewal.",
    perks: ["Every film and episode, in full", "Starts the moment you pay", "Ends after 24 hours"],
  },
  monthly: {
    id: "monthly",
    name: "Monthly Pass",
    priceCents: 1999,
    priceLabel: "$19.99",
    cadence: "per month",
    summary: "Unlimited watching. Renews monthly, cancel anytime.",
    perks: [
      "Every film and episode, in full",
      "New episodes as they land",
      "Cancel anytime in a click",
    ],
  },
} as const;

export type PlanId = keyof typeof PLANS;

export const PLAN_IDS = ["daily", "monthly"] as const satisfies readonly PlanId[];

/** How long a Daily Pass lasts. */
export const DAILY_PASS_MS = 24 * 60 * 60 * 1000;
