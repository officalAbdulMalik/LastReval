"use client";

import { useEffect, useState } from "react";

import { subscribeToComments } from "@/features/social/services/social.client";
import type { Comment } from "@/features/social/types";
import { isFirebaseConfigured } from "@/lib/firebase";

type CommentsState = "loading" | "ready" | "error" | "unavailable";

export function useComments(showId: string) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [state, setState] = useState<CommentsState>(
    isFirebaseConfigured ? "loading" : "unavailable",
  );

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return subscribeToComments(
      showId,
      (items) => {
        setComments(items);
        setState("ready");
      },
      () => setState("error"),
    );
  }, [showId]);

  return { comments, state };
}
