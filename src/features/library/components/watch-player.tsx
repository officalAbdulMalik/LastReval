"use client";

import { useCallback, useEffect, useState, type ComponentProps } from "react";

import { VideoPlayer } from "@/features/catalog/components/video-player";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { PreviewEndedDialog } from "@/features/billing/components/preview-ended-dialog";
import { PreviewLockedOverlay } from "@/features/billing/components/preview-locked-overlay";
import { useEntitlement } from "@/features/billing/hooks/use-entitlement";
import { usePreviewAllowance } from "@/features/billing/hooks/use-preview-allowance";
import {
  getWatchProgress,
  saveWatchProgress,
} from "@/features/streaming/services/stream-api.client";
import { streamVideoIdOf } from "@/features/streaming/source";

/** Don't offer to resume from the first few seconds. */
const MIN_RESUME_SECONDS = 5;

type WatchPlayerProps = Omit<
  ComponentProps<typeof VideoPlayer>,
  "startAt" | "onProgress" | "preview" | "lockedOverlay"
>;

/**
 * The video player, wired to the streaming API's watch progress for signed-in viewers (resume
 * where they left off; saved every 15 s and on pause, end or leaving the tab). Without a pass,
 * playback draws on the free minutes shared by every video; free videos play in full.
 */
export function WatchPlayer(playerProps: WatchPlayerProps) {
  const { user } = useAuth();
  const uid = user?.uid;
  const videoId = streamVideoIdOf(playerProps.src);
  const [resume, setResume] = useState<{ videoId: string; seconds: number } | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (!uid || !videoId) return;
    let cancelled = false;
    getWatchProgress(videoId).then(
      (progress) => {
        if (cancelled || progress.isCompleted || progress.seconds <= MIN_RESUME_SECONDS) return;
        setResume({ videoId, seconds: progress.seconds });
      },
      // No saved position: start from the beginning.
      () => undefined,
    );
    return () => {
      cancelled = true;
    };
  }, [uid, videoId]);

  const onProgress = useCallback(
    (positionSeconds: number) => {
      if (!uid || !videoId) return;
      // Fire and forget: saving must never hold up playback.
      void saveWatchProgress(videoId, positionSeconds).catch(() => undefined);
    },
    [uid, videoId],
  );
  const openDialog = useCallback(() => setIsDialogOpen(true), []);

  const pass = useEntitlement();
  const allowance = usePreviewAllowance();
  const needsPass = pass.status === "none" || pass.status === "expired";
  const preview =
    needsPass && allowance.status === "ready"
      ? { remainingSeconds: allowance.remainingSeconds, onUse: allowance.use, onEnded: openDialog }
      : undefined;

  return (
    <>
      <VideoPlayer
        {...playerProps}
        startAt={resume?.videoId === videoId ? resume?.seconds : undefined}
        onProgress={onProgress}
        preview={preview}
        lockedOverlay={<PreviewLockedOverlay onUnlock={openDialog} />}
      />
      <PreviewEndedDialog
        open={isDialogOpen && preview !== undefined}
        onClose={() => setIsDialogOpen(false)}
        title={playerProps.title}
        refillsAt={allowance.status === "ready" ? allowance.refillsAt : null}
      />
    </>
  );
}
