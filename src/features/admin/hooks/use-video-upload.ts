"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  finishVideoUploadAction,
  startVideoUploadAction,
} from "@/features/admin/actions/media.actions";
import { useAdminSession } from "@/features/admin/hooks/use-admin-session";
import { UNKNOWN_VIDEO_TYPE } from "@/features/admin/schemas/media-upload.schema";
import { setVideo, type VideoTarget } from "@/features/admin/services/admin-catalog.client";
import { subscribeToVideoRecord } from "@/features/admin/services/video-record.client";
import { uploadedVideoDoc, uploadVideoFile } from "@/features/admin/services/video-upload.client";
import { getIdToken } from "@/features/auth/services/auth.client";
import type { VideoDoc } from "@/features/catalog/schemas/catalog.schema";
import type { ActionResult } from "@/types/action-result";

export type UploadPhase =
  | { phase: "idle" }
  | { phase: "uploading"; progress: number }
  | { phase: "processing"; progress: number }
  | { phase: "error"; message: string };

const GENERIC_ERROR = "Something went wrong. Check your connection and try again.";
const ENCODING_FAILED = "This file couldn’t be encoded. Try another file.";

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
 * Uploads a video file for one episode, film or Short to Cloud Storage, starts encoding, and keeps
 * Firestore in step: "uploading" → "processing" → "ready" (with the real duration) or "failed".
 * Shorts play in full for everyone; films and episodes need a pass after the free preview.
 * Encoding runs on its own; reopening the page picks its progress up again.
 */
export function useVideoUpload(target: VideoTarget, current: VideoDoc | null | undefined) {
  const { uploadsEnabled } = useAdminSession();
  const [state, setState] = useState<UploadPhase>({ phase: "idle" });
  const cancelUpload = useRef<(() => void) | null>(null);
  const stopFollowing = useRef<(() => void) | null>(null);
  // Callbacks from the upload and Firestore outlive renders; they read the latest target here.
  const targetRef = useRef(target);
  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  const unfollow = () => {
    stopFollowing.current?.();
    stopFollowing.current = null;
  };

  const follow = useCallback((videoId: string) => {
    unfollow();
    const finish = (doc: VideoDoc, extra: { durationSeconds?: number }, next: UploadPhase) => {
      unfollow();
      setVideo(targetRef.current, doc, extra).then(
        () => setState(next),
        (error: unknown) => setState({ phase: "error", message: messageFor(error) }),
      );
    };

    stopFollowing.current = subscribeToVideoRecord(
      videoId,
      (record) => {
        if (!record) return;
        if (record.status === "ready") {
          finish(
            uploadedVideoDoc(videoId, "ready", record.thumbnailUrl),
            record.durationSeconds === null ? {} : { durationSeconds: record.durationSeconds },
            { phase: "idle" },
          );
        } else if (record.status === "failed") {
          finish(
            uploadedVideoDoc(videoId, "failed"),
            {},
            { phase: "error", message: record.error ?? ENCODING_FAILED },
          );
        } else if (record.status === "processing") {
          setState({ phase: "processing", progress: record.progress });
        }
      },
      () => setState({ phase: "error", message: GENERIC_ERROR }),
    );
  }, []);

  // Resume following a video that was still encoding when the page was last open.
  const processingId = current?.status === "processing" ? current.videoId : null;
  useEffect(() => {
    if (processingId && state.phase === "idle") follow(processingId);
    return unfollow;
    // Only re-run when the video being encoded changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [processingId, follow]);

  useEffect(() => () => cancelUpload.current?.(), []);

  const start = async (file: File, title: string) => {
    if (!uploadsEnabled) return;
    // A replacement supersedes any video still encoding.
    unfollow();
    setState({ phase: "uploading", progress: 0 });
    try {
      const { videoId, uploadUrl } = unwrap(
        await startVideoUploadAction({
          idToken: await getIdToken(),
          title,
          access: targetRef.current.kind === "short" ? "free" : "pass",
          contentType: file.type.startsWith("video/") ? file.type : UNKNOWN_VIDEO_TYPE,
        }),
      );
      await setVideo(targetRef.current, uploadedVideoDoc(videoId, "uploading"));
      cancelUpload.current = uploadVideoFile(uploadUrl, file, {
        onProgress: (progress) => setState({ phase: "uploading", progress }),
        onError: () => setState({ phase: "error", message: "The upload stopped. Try again." }),
        onDone: () => {
          cancelUpload.current = null;
          setState({ phase: "processing", progress: 0 });
          void (async () => {
            try {
              unwrap(await finishVideoUploadAction({ idToken: await getIdToken(), videoId }));
              await setVideo(targetRef.current, uploadedVideoDoc(videoId, "processing"));
              follow(videoId);
            } catch (error) {
              setState({ phase: "error", message: messageFor(error) });
            }
          })();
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

  return { state, start, cancel, canUpload: uploadsEnabled };
}
