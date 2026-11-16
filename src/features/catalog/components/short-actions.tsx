"use client";

import Link from "next/link";
import { useState } from "react";

import { Icon, type IconName } from "@/components/ui/icon";
import { useMyList } from "@/features/library/hooks/use-my-list";
import { useShortLike } from "@/features/social/hooks/use-short-like";
import { ROUTES } from "@/lib/constants";
import { formatCount } from "@/lib/format-count";
import { cn } from "@/lib/utils";

const RAIL_BUTTON =
  "flex size-12 items-center justify-center rounded-full bg-foreground/12 backdrop-blur-md transition-colors hover:bg-foreground/20";
const RAIL_ITEM =
  "flex flex-col items-center gap-1.5 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function RailIcon({ icon, active }: { icon: IconName; active?: boolean }) {
  return (
    <span className={cn(RAIL_BUTTON, active && "bg-accent text-accent-foreground hover:bg-accent")}>
      <Icon name={icon} className="size-5" />
    </span>
  );
}

type ShortActionsProps = {
  shortId: string;
  showId: string;
  title: string;
  watchHref: string;
};

/** Like / comments / share / save rail beside a short. */
export function ShortActions({ shortId, showId, title, watchHref }: ShortActionsProps) {
  const like = useShortLike(shortId);
  const myList = useMyList();
  const [isCopied, setIsCopied] = useState(false);
  const isSaved = myList.showIds.includes(showId);
  const signInHref = `${ROUTES.signIn}?next=${ROUTES.shorts}`;
  const likesLabel = `${like.count} ${like.count === 1 ? "like" : "likes"}`;

  const share = async () => {
    const url = new URL(watchHref, window.location.origin).toString();
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
  };

  return (
    <div className="flex flex-col items-center gap-4 text-xs font-bold">
      {like.canLike ? (
        <button
          type="button"
          aria-pressed={like.isLiked}
          aria-label={`${like.isLiked ? "Unlike" : "Like"} (${likesLabel})`}
          onClick={() => void like.toggle()}
          className={RAIL_ITEM}
        >
          <RailIcon icon={like.isLiked ? "heart-filled" : "heart"} active={like.isLiked} />
          {formatCount(like.count)}
        </button>
      ) : (
        <Link
          href={signInHref}
          aria-label={`Sign in to like (${likesLabel})`}
          className={RAIL_ITEM}
        >
          <RailIcon icon="heart" />
          {formatCount(like.count)}
        </Link>
      )}

      <Link href={`${watchHref}#comments`} className={RAIL_ITEM}>
        <RailIcon icon="comment" />
        Comments
      </Link>

      <button type="button" onClick={() => void share()} className={RAIL_ITEM}>
        <RailIcon icon="share" />
        {isCopied ? "Copied" : "Share"}
      </button>

      {myList.state === "ready" ? (
        <button
          type="button"
          aria-pressed={isSaved}
          onClick={() => void myList.toggle(showId)}
          className={RAIL_ITEM}
        >
          <RailIcon icon="bookmark" active={isSaved} />
          {isSaved ? "Saved" : "Save"}
        </button>
      ) : (
        <Link href={signInHref} className={RAIL_ITEM}>
          <RailIcon icon="bookmark" />
          Save
        </Link>
      )}
    </div>
  );
}
