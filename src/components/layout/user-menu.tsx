"use client";

import Link from "next/link";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { ROUTES } from "@/lib/constants";

/** Account avatar when signed in, otherwise a "Sign in" button. */
export function UserMenu() {
  const { status, user } = useAuth();

  if (status === "signed-in") {
    return (
      <Link
        href={ROUTES.account}
        aria-label={`Account: ${user.displayName}`}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-avatar text-sm font-bold transition-colors hover:bg-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {user.initials}
      </Link>
    );
  }

  if (status === "loading") {
    return <span aria-hidden="true" className="size-11 animate-pulse rounded-full bg-avatar" />;
  }

  return (
    <Link
      href={ROUTES.signIn}
      className="flex h-11 shrink-0 items-center rounded-full bg-accent px-4 text-sm font-extrabold text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-5"
    >
      Sign in
    </Link>
  );
}
