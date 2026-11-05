"use client";

import { useId, useState, type FormEvent } from "react";

import type { AuthUser } from "@/features/auth/types";
import { commentSchema, MAX_COMMENT_LENGTH } from "@/features/social/schemas/comment.schema";
import { addComment } from "@/features/social/services/social.client";

type CommentFormProps = {
  showId: string;
  user: AuthUser;
};

export function CommentForm({ showId, user }: CommentFormProps) {
  const id = useId();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPosting, setIsPosting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = commentSchema.safeParse({ text });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your comment.");
      return;
    }
    setIsPosting(true);
    setError(null);
    try {
      await addComment(showId, user, parsed.data.text);
      setText("");
    } catch {
      setError("Your comment didn’t post. Please try again.");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex gap-3">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-avatar text-sm font-bold"
      >
        {user.initials}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <label htmlFor={id} className="sr-only">
          Add a comment
        </label>
        <textarea
          id={id}
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={2}
          maxLength={MAX_COMMENT_LENGTH}
          placeholder="Add a comment…"
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full resize-y rounded-2xl border border-line-strong bg-background px-4 py-3 text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted tabular-nums">
            {text.length}/{MAX_COMMENT_LENGTH}
          </span>
          <button
            type="submit"
            disabled={isPosting || text.trim().length === 0}
            className="h-10 rounded-full bg-accent px-5 text-sm font-extrabold text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
          >
            {isPosting ? "Posting…" : "Post"}
          </button>
        </div>
        {error ? (
          <p id={`${id}-error`} role="alert" className="text-sm text-danger">
            {error}
          </p>
        ) : null}
      </div>
    </form>
  );
}
