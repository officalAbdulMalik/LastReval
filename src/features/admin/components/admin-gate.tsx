"use client";

import type { ReactNode } from "react";

import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { useIsAdmin } from "@/features/admin/hooks/use-is-admin";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ROUTES } from "@/lib/constants";

/** Shows the admin only to accounts listed in admins/{uid}. Firestore rules enforce the same. */
export function AdminGate({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const admin = useIsAdmin(user?.uid ?? null);

  if (status === "loading" || (status === "signed-in" && admin.status === "loading")) {
    return <PageSkeleton />;
  }

  if (status !== "signed-in") {
    return (
      <EmptyState
        icon="info"
        title="Sign in to manage LastReveal"
        description="The admin is for the people who publish titles."
        action={<ButtonLink href={`${ROUTES.signIn}?next=${ROUTES.admin}`}>Sign in</ButtonLink>}
      />
    );
  }

  if (admin.status === "error" || (admin.status === "ready" && !admin.data)) {
    return (
      <EmptyState
        icon="info"
        title="This account can’t publish"
        description="Ask the owner to add your account to the admins list in the Firebase console."
        action={<ButtonLink href={ROUTES.home}>Back to home</ButtonLink>}
      />
    );
  }

  return children;
}
