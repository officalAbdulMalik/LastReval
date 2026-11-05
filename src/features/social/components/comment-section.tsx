"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { CommentForm } from "@/features/social/components/comment-form";
import { useComments } from "@/features/social/hooks/use-comments";
import { deleteComment } from "@/features/social/services/social.client";
import { ROUTES } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/format-relative-time";

type CommentSectionProps = {
  showId: string;
};

export function CommentSection({ showId }: CommentSectionProps) {
  const pathname = usePathname();
  const { status, user } = useAuth();
  const { comments, state } = useComments(showId);

  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="flex scroll-mt-32 flex-col gap-6"
    >
      <h2 id="comments-heading" className="font-display text-2xl font-bold tracking-tight">
        Comments {state === "ready" ? <span className="text-soft">({comments.length})</span> : null}
      </h2>

      {status === "signed-in" ? (
        <CommentForm showId={showId} user={user} />
      ) : status === "signed-out" ? (
        <p className="rounded-2xl border border-line bg-surface px-5 py-4 text-bright">
          <Link
            href={`${ROUTES.signIn}?next=${encodeURIComponent(`${pathname}#comments`)}`}
            className="font-bold text-accent hover:underline"
          >
            Sign in
          </Link>{" "}
          to join the conversation.
        </p>
      ) : null}

      {state === "unavailable" ? (
        <p className="text-soft">Comments open once accounts are connected.</p>
      ) : state === "loading" ? (
        <div
          role="status"
          aria-label="Loading comments"
          className="h-24 animate-pulse rounded-2xl bg-surface"
        />
      ) : state === "error" ? (
        <p className="text-soft">Comments couldn’t load. Refresh to try again.</p>
      ) : comments.length === 0 ? (
        <p className="text-soft">No comments yet — be the first.</p>
      ) : (
        <ul className="flex flex-col gap-5">
          {comments.map((comment) => (
            <li key={comment.id} className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-raised text-sm font-bold"
              >
                {comment.displayName.slice(0, 1).toUpperCase()}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                  <span className="font-bold">{comment.displayName}</span>
                  {comment.createdAt ? (
                    <time dateTime={comment.createdAt.toISOString()} className="text-muted">
                      {formatRelativeTime(comment.createdAt)}
                    </time>
                  ) : null}
                </p>
                <p className="leading-relaxed break-words whitespace-pre-line text-bright">
                  {comment.text}
                </p>
                {user?.uid === comment.uid ? (
                  <button
                    type="button"
                    onClick={() => void deleteComment(showId, comment.id)}
                    className="w-fit text-xs font-semibold text-muted hover:text-danger"
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
