"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { subscribeToProgress } from "@/features/library/services/library.client";
import type { LoadState, ProgressEntry } from "@/features/library/types";

/** The signed-in user's recently watched titles, kept live. */
export function useProgress() {
  const { status: authStatus, user } = useAuth();
  const uid = user?.uid;
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");

  useEffect(() => {
    if (!uid) return;
    return subscribeToProgress(
      uid,
      (items) => {
        setEntries(items);
        setLoadState("ready");
      },
      () => setLoadState("error"),
    );
  }, [uid]);

  const state: LoadState = uid ? loadState : authStatus === "loading" ? "loading" : "signed-out";

  return { entries, state };
}
