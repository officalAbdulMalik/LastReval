"use client";

import { useSearchParams } from "next/navigation";

/** Shown when the viewer comes back from Stripe without paying. */
export function CheckoutCancelledNote() {
  const params = useSearchParams();
  if (params.get("checkout") !== "cancelled") return null;
  return (
    <p
      role="status"
      className="rounded-2xl border border-line bg-surface px-5 py-4 text-sm text-soft"
    >
      Checkout was cancelled, so you haven’t been charged. Pick a pass whenever you’re ready.
    </p>
  );
}
