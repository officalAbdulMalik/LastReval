"use client";

import { useCallback, useState, type ComponentProps } from "react";

import { VideoPlayer } from "@/features/catalog/components/video-player";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { PreviewEndedDialog } from "@/features/billing/components/preview-ended-dialog";
import { PreviewLockedOverlay } from "@/features/billing/components/preview-locked-overlay";
import { useEntitlement } from "@/features/billing/hooks/use-entitlement";
import { usePreviewAllowance } from "@/features/billing/hooks/use-preview-allowance";
import { useProgress } from "@/features/library/hooks/use-progress";
import { saveProgress } from "@/features/library/services/library.client";

type WatchPlayerProps = Omit<
  ComponentProps<typeof VideoPlayer>,
  "startAt" | "onProgress" | "preview" | "lockedOverlay"
> & {
  showId: string;
  /** 0 for films. */
  episode: number;
};

/**
 * The video player, wired to save and resume the signed-in viewer's progress. Without a pass,
 * playback draws on the free minutes shared by every video; while the pass or the minutes are
 * still loading nothing is held back.
 */
export function WatchPlayer({ showId, episode, ...playerProps }: WatchPlayerProps) {
  const { user } = useAuth();
  const uid = user?.uid;
  const { entries } = useProgress();
  const saved = entries.find((entry) => entry.showId === showId && entry.episode === episode);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const onProgress = useCallback(
    (positionSeconds: number, durationSeconds: number) => {
      if (!uid) return;
      void saveProgress(uid, showId, { episode, positionSeconds, durationSeconds }).catch(
        () => undefined,
      );
    },
    [uid, showId, episode],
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
        startAt={saved?.positionSeconds}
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
