"use client";

import { usePathname } from "next/navigation";

import { ButtonLink } from "@/components/ui/button-link";
import { Icon } from "@/components/ui/icon";
import type { SourceProblem } from "@/features/catalog/hooks/use-video-source";
import { ROUTES } from "@/lib/constants";

const COPY: Record<Exclude<SourceProblem, "error">, { title: string; detail: string }> = {
  "sign-in": {
    title: "Sign in to watch",
    detail: "Sign in to start watching. It only takes a moment.",
  },
  "no-access": {
    title: "This one needs a pass",
    detail: "Get a pass to unlock every film and episode.",
  },
  preparing: {
    title: "This episode is being prepared",
    detail: "It’ll be ready to watch shortly. Check back in a few minutes.",
  },
  missing: {
    title: "This video isn’t available",
    detail: "It may have been removed. Try another title.",
  },
};

/** What the viewer sees when the streaming service won't play a video for them yet. */
export function SourceProblemOverlay({ problem }: { problem: Exclude<SourceProblem, "error"> }) {
  const pathname = usePathname();
  const { title, detail } = COPY[problem];
  const action =
    problem === "sign-in" ? (
      <ButtonLink href={`${ROUTES.signIn}?next=${encodeURIComponent(pathname)}`}>
        Sign in
      </ButtonLink>
    ) : problem === "no-access" ? (
      <ButtonLink href={ROUTES.plans}>See passes</ButtonLink>
    ) : null;

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-background/85 p-5 text-center backdrop-blur-md">
      <span className="flex size-11 items-center justify-center rounded-full bg-accent/15 text-accent sm:size-14">
        <Icon name={problem === "preparing" ? "clock" : "info"} className="size-5 sm:size-7" />
      </span>
      <p className="font-display text-lg font-extrabold sm:text-2xl">{title}</p>
      <p className="max-w-sm text-sm text-soft">{detail}</p>
      {action}
    </div>
  );
}
