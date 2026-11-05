"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  addToMyList,
  removeFromMyList,
  subscribeToMyList,
} from "@/features/library/services/library.client";
import type { LoadState } from "@/features/library/types";

/** The signed-in user's saved titles, kept live, plus a toggle. */
export function useMyList() {
  const { status: authStatus, user } = useAuth();
  const uid = user?.uid;
  const [showIds, setShowIds] = useState<string[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");

  useEffect(() => {
    if (!uid) return;
    return subscribeToMyList(
      uid,
      (ids) => {
        setShowIds(ids);
        setLoadState("ready");
      },
      () => setLoadState("error"),
    );
  }, [uid]);

  const toggle = async (showId: string) => {
    if (!uid) return;
    if (showIds.includes(showId)) await removeFromMyList(uid, showId);
    else await addToMyList(uid, showId);
  };

  const state: LoadState = uid ? loadState : authStatus === "loading" ? "loading" : "signed-out";

  return { showIds, state, toggle };
}
