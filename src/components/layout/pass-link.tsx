"use client";

import Link from "next/link";

import { useEntitlement } from "@/features/billing/hooks/use-entitlement";
import { ROUTES } from "@/lib/constants";

/** "Get a pass" in the header, for everyone without an active pass. */
export function PassLink() {
  const pass = useEntitlement();
  if (pass.status === "active" || pass.status === "loading") return null;
  return (
    <Link
      href={ROUTES.plans}
      className="flex h-9 shrink-0 items-center rounded-full border border-accent/60 px-3 text-xs font-extrabold text-accent transition-colors hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:h-11 sm:px-4 sm:text-sm"
    >
      Get a pass
    </Link>
  );
}
