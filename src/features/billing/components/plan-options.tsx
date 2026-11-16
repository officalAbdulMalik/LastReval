"use client";

import { Icon } from "@/components/ui/icon";
import { useCheckout } from "@/features/billing/hooks/use-checkout";
import { PLAN_IDS, PLANS, type PlanId } from "@/features/billing/plans";
import { cn } from "@/lib/utils";

/** The plan highlighted as the better deal. */
const FEATURED: PlanId = "monthly";

type PlanOptionsProps = {
  /** Compact cards for the paywall inside the player. */
  compact?: boolean;
};

/** The two passes side by side, each with its own "buy" button. */
export function PlanOptions({ compact = false }: PlanOptionsProps) {
  const checkout = useCheckout();

  return (
    <div className="flex flex-col gap-3">
      <ul className={cn("grid gap-3", compact ? "sm:grid-cols-2" : "gap-5 md:grid-cols-2")}>
        {PLAN_IDS.map((id) => {
          const plan = PLANS[id];
          const featured = id === FEATURED;
          const busy = checkout.pending === id;
          return (
            <li
              key={id}
              className={cn(
                "relative flex flex-col rounded-3xl border bg-surface text-left",
                compact ? "gap-3 p-4" : "gap-5 p-6 sm:p-8",
                featured ? "border-accent shadow-xl shadow-accent/10" : "border-line",
              )}
            >
              {featured ? (
                <span className="absolute -top-3 right-5 rounded-full bg-accent px-3 py-1 text-xs font-extrabold text-accent-foreground">
                  Best value
                </span>
              ) : null}
              <div>
                <h3 className={cn("font-display font-bold", compact ? "text-lg" : "text-2xl")}>
                  {plan.name}
                </h3>
                <p className="mt-1 flex items-baseline gap-1.5">
                  <span
                    className={cn("font-display font-extrabold", compact ? "text-2xl" : "text-4xl")}
                  >
                    {plan.priceLabel}
                  </span>
                  <span className="text-sm text-soft">{plan.cadence}</span>
                </p>
                <p className="mt-1 text-sm text-soft">{plan.summary}</p>
              </div>
              {compact ? null : (
                <ul className="flex flex-col gap-2 text-sm">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-2">
                      <Icon name="check" className="size-4 shrink-0 text-accent" />
                      {perk}
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                disabled={checkout.pending !== null}
                onClick={() => void checkout.buy(id)}
                className={cn(
                  "mt-auto inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60",
                  featured
                    ? "bg-accent text-accent-foreground hover:bg-accent/90"
                    : "border border-line-strong hover:bg-foreground/10",
                )}
              >
                {busy ? "Opening checkout…" : `Get the ${plan.name}`}
              </button>
            </li>
          );
        })}
      </ul>
      {checkout.error ? (
        <p role="alert" className="text-sm text-danger">
          {checkout.error}
        </p>
      ) : null}
      <p className="text-xs text-muted">
        Secure payment by Stripe. Prices in US dollars. The Monthly Pass renews each month until you
        cancel; the Daily Pass never renews.
      </p>
    </div>
  );
}
