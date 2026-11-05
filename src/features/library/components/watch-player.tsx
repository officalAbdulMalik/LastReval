"use client";

import { useCallback, type ComponentProps } from "react";

import { VideoPlayer } from "@/features/catalog/components/video-player";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useProgress } from "@/features/library/hooks/use-progress";
import { saveProgress } from "@/features/library/services/library.client";

type WatchPlayerProps = Omit<ComponentProps<typeof VideoPlayer>, "startAt" | "onProgress"> & {
  showId: string;
  /** 0 for films. */
  episode: number;
};

/** The video player, wired to save and resume the signed-in viewer's progress. */
export function WatchPlayer({ showId, episode, ...playerProps }: WatchPlayerProps) {
  const { user } = useAuth();
  const uid = user?.uid;
  const { entries } = useProgress();
  const saved = entries.find((entry) => entry.showId === showId && entry.episode === episode);

  const onProgress = useCallback(
    (positionSeconds: number, durationSeconds: number) => {
      if (!uid) return;
      void saveProgress(uid, showId, { episode, positionSeconds, durationSeconds }).catch(
        () => undefined,
      );
    },
    [uid, showId, episode],
  );

  return <VideoPlayer {...playerProps} startAt={saved?.positionSeconds} onProgress={onProgress} />;
}
