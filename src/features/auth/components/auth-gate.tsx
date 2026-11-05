"use client";

import type { ReactNode } from "react";

import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ROUTES } from "@/lib/constants";

/** Shows the sign-in form only to signed-out visitors; explains when auth isn't set up. */
export function AuthGate({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();

  if (status === "unavailable") {
    return (
      <EmptyState
        icon="info"
        title="Sign-in isn’t available yet"
        description="Accounts are being connected. You can still browse and watch everything."
        action={<ButtonLink href={ROUTES.home}>Back to home</ButtonLink>}
      />
    );
  }

  if (status === "signed-in") {
    return (
      <EmptyState
        icon="check"
        title={`You’re signed in as ${user.displayName}`}
        description="Pick up where you left off, or manage your account."
        action={<ButtonLink href={ROUTES.account}>Go to account</ButtonLink>}
      />
    );
  }

  return children;
}
