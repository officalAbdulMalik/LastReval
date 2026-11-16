"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  getEncodingStateAction,
  startVideoUploadAction,
} from "@/features/admin/actions/bunny.actions";
import { useAdminSession } from "@/features/admin/hooks/use-admin-session";
import { setVideo, type VideoTarget } from "@/features/admin/services/admin-catalog.client";
import { bunnyVideoDoc, uploadBunnyVideo } from "@/features/admin/services/bunny.client";
import { getIdToken } from "@/features/auth/services/auth.client";
import type { VideoDoc } from "@/features/catalog/schemas/catalog.schema";
import type { ActionResult } from "@/types/action-result";

const POLL_INTERVAL_MS = 5000;

export type UploadPhase =
  | { phase: "idle" }
  | { phase: "uploading"; progress: number }
  | { phase: "processing"; progress: number }
  | { phase: "error"; message: string };

const GENERIC_ERROR = "Something went wrong. Check your connection and try again.";

/** A failed Server Action whose message is already safe to show. */
class ActionError extends Error {}

function messageFor(error: unknown): string {
  return error instanceof ActionError ? error.message : GENERIC_ERROR;
}

function unwrap<T>(result: ActionResult<T>): T {
  if (!result.ok) throw new ActionError(result.error);
  return result.data;
}

/**
 * Uploads a video file to Bunny Stream for one episode, film or Short, and keeps Firestore in
 * step: "uploading" → "processing" → "ready" (with the real duration) or "failed".
 * Encoding is followed while this page is open; reopening the page resumes following it.
 */
export function useVideoUpload(target: VideoTarget, current: VideoDoc | null | undefined) {
  const { config, uploadsEnabled } = useAdminSession();
  const [state, setState] = useState<UploadPhase>({ phase: "idle" });
  const cancelUpload = useRef<(() => void) | null>(null);
  const pollTimer = useRef<number | undefined>(undefined);
  // Callbacks from the upload and polling outlive renders; they read the latest target here.
  const targetRef = useRef(target);
  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  const stopPolling = () => window.clearTimeout(pollTimer.current);

  const follow = useCallback(
    (videoId: string) => {
      if (!config || !uploadsEnabled) return;
      stopPolling();
      const check = async () => {
        try {
          const encoding = unwrap(
            await getEncodingStateAction({ idToken: await getIdToken(), videoId }),
          );
          if (encoding.state === "processing") {
            setState({ phase: "processing", progress: encoding.progress });
            pollTimer.current = window.setTimeout(() => void check(), POLL_INTERVAL_MS);
            return;
          }
          const ready = encoding.state === "ready";
          await setVideo(
            targetRef.current,
            bunnyVideoDoc(config, videoId, ready ? "ready" : "failed"),
            ready ? { durationSeconds: encoding.durationSeconds } : {},
          );
          setState(
            ready
              ? { phase: "idle" }
              : { phase: "error", message: "Bunny couldn’t encode this file." },
          );
        } catch (error) {
          setState({ phase: "error", message: messageFor(error) });
        }
      };
      void check();
    },
    [config, uploadsEnabled],
  );

  // Resume following a video that was still encoding when the page was last open.
  const processingId = current?.status === "processing" ? current.bunnyVideoId : null;
  useEffect(() => {
    if (processingId && state.phase === "idle") follow(processingId);
    return stopPolling;
    // Only re-run when the video being encoded changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [processingId, follow]);

  useEffect(() => () => cancelUpload.current?.(), []);

  const start = async (file: File, title: string) => {
    if (!config || !uploadsEnabled) return;
    // A replacement supersedes any video still encoding.
    stopPolling();
    setState({ phase: "uploading", progress: 0 });
    try {
      const ticket = unwrap(await startVideoUploadAction({ idToken: await getIdToken(), title }));
      const { videoId } = ticket;
      await setVideo(targetRef.current, bunnyVideoDoc(config, videoId, "uploading"));
      cancelUpload.current = uploadBunnyVideo(config, ticket, file, {
        onProgress: (progress) => setState({ phase: "uploading", progress }),
        onError: () => setState({ phase: "error", message: "The upload stopped. Try again." }),
        onDone: () => {
          cancelUpload.current = null;
          setState({ phase: "processing", progress: 0 });
          void setVideo(targetRef.current, bunnyVideoDoc(config, videoId, "processing"))
            .then(() => follow(videoId))
            .catch((error: unknown) => setState({ phase: "error", message: messageFor(error) }));
        },
      });
    } catch (error) {
      setState({ phase: "error", message: messageFor(error) });
    }
  };

  const cancel = () => {
    cancelUpload.current?.();
    cancelUpload.current = null;
    setState({ phase: "idle" });
  };

  return { state, start, cancel, canUpload: Boolean(config && uploadsEnabled) };
}
