"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import type { LoadState, ProgressEntry } from "@/features/library/types";
import { getContinueWatching } from "@/features/streaming/services/stream-api.client";

/** The signed-in viewer's in-progress videos from the streaming API, most recent first. */
export function useProgress() {
  const { status: authStatus, user } = useAuth();
  const uid = user?.uid;
  const [loaded, setLoaded] = useState<{
    uid: string;
    entries: ProgressEntry[];
    state: LoadState;
  } | null>(null);

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    getContinueWatching().then(
      (videos) => {
        if (cancelled) return;
        setLoaded({
          uid,
          state: "ready",
          entries: videos.map((video) => ({
            videoId: video.id,
            positionSeconds: video.progress.seconds,
            durationSeconds: video.duration ?? 0,
            percentage: video.progress.percentage,
          })),
        });
      },
      () => !cancelled && setLoaded({ uid, entries: [], state: "error" }),
    );
    return () => {
      cancelled = true;
    };
  }, [uid]);

  if (!uid)
    return { entries: [], state: authStatus === "loading" ? "loading" : "signed-out" } as const;
  if (loaded?.uid !== uid) return { entries: [], state: "loading" } as const;
  return { entries: loaded.entries, state: loaded.state };
}
