"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Icon } from "@/components/ui/icon";
import { useMyList } from "@/features/library/hooks/use-my-list";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const SIZE_CLASSES = {
  md: "h-11 gap-2 px-5 text-sm font-bold",
  lg: "h-14 gap-2.5 px-7 text-base font-extrabold sm:text-lg",
  "icon-lg": "size-14 justify-center",
} as const;

type MyListButtonProps = {
  showId: string;
  title: string;
  size?: keyof typeof SIZE_CLASSES;
};

/** Adds/removes a title from My List. Signed-out visitors are sent to sign in first. */
export function MyListButton({ showId, title, size = "md" }: MyListButtonProps) {
  const pathname = usePathname();
  const { showIds, state, toggle } = useMyList();
  const [isSaving, setIsSaving] = useState(false);
  const isSaved = showIds.includes(showId);
  const iconOnly = size === "icon-lg";

  const className = cn(
    "inline-flex shrink-0 items-center justify-center rounded-full border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60",
    isSaved
      ? "border-accent bg-accent/15 text-accent"
      : "border-foreground/18 bg-foreground/12 text-foreground backdrop-blur-md hover:bg-foreground/18",
    SIZE_CLASSES[size],
  );
  const label = isSaved ? "In My List" : "My List";
  const content = (
    <>
      <Icon name={isSaved ? "check" : "plus"} className="size-5" />
      {iconOnly ? null : label}
    </>
  );

  if (state === "signed-out") {
    return (
      <Link
        href={`${ROUTES.signIn}?next=${encodeURIComponent(pathname)}`}
        aria-label={iconOnly ? `Sign in to add ${title} to My List` : undefined}
        className={className}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={
        iconOnly
          ? `${isSaved ? "Remove" : "Add"} ${title} ${isSaved ? "from" : "to"} My List`
          : undefined
      }
      disabled={state !== "ready" || isSaving}
      onClick={async () => {
        setIsSaving(true);
        try {
          await toggle(showId);
        } finally {
          setIsSaving(false);
        }
      }}
      className={className}
    >
      {content}
    </button>
  );
}
