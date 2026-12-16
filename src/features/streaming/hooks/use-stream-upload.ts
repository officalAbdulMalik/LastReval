"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getIdToken } from "@/features/auth/services/auth.client";
import {
  getUploadStatus,
  requireStreamApiUrl,
  retryUpload,
  StreamApiError,
} from "@/features/streaming/services/stream-api.client";
import { uploadVideo } from "@/features/streaming/services/upload-video.client";
import type { UploadMetadata } from "@/features/streaming/types";

/** How often processing is checked; the server works on its own meanwhile. */
const POLL_MS = 2500;
/** Consecutive failed checks before giving up on following the job (it keeps running). */
const MAX_POLL_FAILURES = 5;
const CANCELLED = "Upload cancelled.";
const PROCESSING_FAILED = "Processing failed. Retry, or upload another file.";

export type UploadedIds = { uploadId: string; videoId: string };

export type StreamUploadState =
  | { phase: "idle" }
  | { phase: "uploading"; percent: number; loadedBytes: number; totalBytes: number }
  | { phase: "processing"; ids: UploadedIds; percent: number; message: string | null }
  | { phase: "completed"; ids: UploadedIds }
  | { phase: "failed"; ids: UploadedIds; message: string }
  | { phase: "error"; message: string };

type Callbacks = {
  /** The file reached storage and processing started. */
  onUploaded?: (ids: UploadedIds) => void;
  onCompleted?: (ids: UploadedIds) => void;
  onFailed?: (ids: UploadedIds, message: string) => void;
};

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * Uploads a video to the streaming API in two stages: the bytes to Backblaze (cancellable; the
 * tab must stay open), then processing on the server, which is polled until it completes or
 * fails. Processing carries on if the page closes; `follow` picks it up again later.
 */
export function useStreamUpload(callbacks: Callbacks = {}) {
  const [state, setState] = useState<StreamUploadState>({ phase: "idle" });
  const abort = useRef<AbortController | null>(null);
  const callbacksRef = useRef(callbacks);
  useEffect(() => {
    callbacksRef.current = callbacks;
  });

  // Leaving during stage 1 would drop the upload.
  const isUploading = state.phase === "uploading";
  useEffect(() => {
    if (!isUploading) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isUploading]);

  useEffect(() => () => abort.current?.abort(), []);

  // Stage 2: follow processing until it ends.
  const processing = state.phase === "processing" ? state.ids : null;
  const uploadId = processing?.uploadId;
  const videoId = processing?.videoId;
  useEffect(() => {
    if (!uploadId || !videoId) return;
    const ids = { uploadId, videoId };
    let stopped = false;
    let timer: number | undefined;
    let failures = 0;

    const check = async () => {
      try {
        const status = await getUploadStatus(uploadId);
        if (stopped) return;
        failures = 0;
        if (status.status === "completed") {
          setState({ phase: "completed", ids });
          callbacksRef.current.onCompleted?.(ids);
          return;
        }
        if (status.status === "failed" || status.status === "cancelled") {
          const message = status.error ?? status.message ?? PROCESSING_FAILED;
          setState({ phase: "failed", ids, message });
          callbacksRef.current.onFailed?.(ids, message);
          return;
        }
        setState({
          phase: "processing",
          ids,
          percent: Math.round(status.progress ?? 0),
          message: status.message ?? null,
        });
      } catch (error) {
        if (stopped) return;
        failures += 1;
        if (failures >= MAX_POLL_FAILURES) {
          setState({ phase: "error", message: messageOf(error, PROCESSING_FAILED) });
          return;
        }
      }
      timer = window.setTimeout(() => void check(), POLL_MS);
    };

    void check();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [uploadId, videoId]);

  const start = useCallback(async (file: File, metadata: UploadMetadata) => {
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setState({ phase: "uploading", percent: 0, loadedBytes: 0, totalBytes: file.size });
    try {
      const ids = await uploadVideo({
        apiBase: requireStreamApiUrl(),
        getToken: getIdToken,
        file,
        metadata,
        signal: controller.signal,
        onProgress: ({ percent, loadedBytes, totalBytes }) =>
          setState({ phase: "uploading", percent, loadedBytes, totalBytes }),
      });
      abort.current = null;
      setState({ phase: "processing", ids, percent: 0, message: null });
      callbacksRef.current.onUploaded?.(ids);
    } catch (error) {
      if (controller.signal.aborted) {
        setState({ phase: "error", message: CANCELLED });
        return;
      }
      setState({
        phase: "error",
        message: messageOf(error, "The upload stopped. Try again."),
      });
    }
  }, []);

  /** Follows a job that was started earlier, e.g. before the page was reloaded. */
  const follow = useCallback((ids: UploadedIds) => {
    setState({ phase: "processing", ids, percent: 0, message: null });
  }, []);

  /** Re-processes a failed upload from the file the server kept; no re-upload. */
  const retry = useCallback(async (ids: UploadedIds) => {
    try {
      await retryUpload(ids.uploadId);
      setState({ phase: "processing", ids, percent: 0, message: null });
    } catch (error) {
      const message = error instanceof StreamApiError ? error.message : PROCESSING_FAILED;
      setState({ phase: "failed", ids, message });
    }
  }, []);

  const cancel = useCallback(() => abort.current?.abort(), []);
  const reset = useCallback(() => setState({ phase: "idle" }), []);

  return { state, start, follow, retry, cancel, reset };
}
