"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon, type IconName } from "@/components/ui/icon";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { PassStatusCard } from "@/features/billing/components/pass-status-card";
import { signOut } from "@/features/auth/services/auth.client";
import { useMyList } from "@/features/library/hooks/use-my-list";
import { useProgress } from "@/features/library/hooks/use-progress";
import { ROUTES } from "@/lib/constants";

const CARD = "rounded-3xl border border-line bg-surface p-6 sm:p-8";

export function AccountView() {
  const router = useRouter();
  const { status, user } = useAuth();
  const myList = useMyList();
  const progress = useProgress();
  const [isSigningOut, setIsSigningOut] = useState(false);

  if (status === "loading") {
    return (
      <div
        role="status"
        aria-label="Loading account"
        className="h-64 animate-pulse rounded-3xl bg-surface"
      />
    );
  }

  if (status !== "signed-in") {
    return (
      <EmptyState
        icon="info"
        title="You’re not signed in"
        description="Sign in to sync My List, comments and your progress across devices."
        action={<ButtonLink href={`${ROUTES.signIn}?next=${ROUTES.account}`}>Sign in</ButtonLink>}
      />
    );
  }

  const joined = user.joinedAt
    ? new Date(user.joinedAt).toLocaleDateString("en", { month: "long", year: "numeric" })
    : null;

  const shortcuts: { label: string; detail: string; href: string; icon: IconName }[] = [
    {
      label: "My List",
      detail: `${myList.showIds.length} saved`,
      href: ROUTES.myList,
      icon: "bookmark",
    },
    {
      label: "Continue watching",
      detail: `${progress.entries.length} in progress`,
      href: ROUTES.myList,
      icon: "play",
    },
    { label: "Help centre", detail: "Playback, devices, account", href: ROUTES.help, icon: "info" },
  ];

  return (
    <div className="flex flex-col gap-10">
      <section
        aria-labelledby="profile-heading"
        className={`${CARD} flex flex-wrap items-center gap-5`}
      >
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-accent font-display text-xl font-extrabold text-accent-foreground sm:size-20 sm:text-2xl">
          {user.initials}
        </span>
        <div className="flex min-w-0 flex-1 basis-40 flex-col gap-1">
          <h2 id="profile-heading" className="truncate font-display text-2xl font-bold">
            {user.displayName}
          </h2>
          <p className="truncate text-soft">{user.email}</p>
          {joined ? <p className="text-sm text-muted">Member since {joined}</p> : null}
        </div>
        <button
          type="button"
          disabled={isSigningOut}
          onClick={async () => {
            setIsSigningOut(true);
            await signOut();
            router.replace(ROUTES.home);
          }}
          className="h-11 w-full rounded-full border border-line-strong px-5 text-sm font-bold transition-colors hover:border-danger hover:text-danger focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60 sm:w-auto"
        >
          {isSigningOut ? "Signing out…" : "Sign out"}
        </button>
      </section>

      <PassStatusCard />

      <section aria-labelledby="shortcuts-heading" className="flex flex-col gap-5">
        <h2 id="shortcuts-heading" className="font-display text-2xl font-bold tracking-tight">
          Your library
        </h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {shortcuts.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
              >
                <span className="flex size-11 items-center justify-center rounded-full bg-raised text-accent">
                  <Icon name={item.icon} className="size-5" />
                </span>
                <span className="flex flex-col">
                  <span className="font-bold">{item.label}</span>
                  <span className="text-sm text-soft">{item.detail}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
