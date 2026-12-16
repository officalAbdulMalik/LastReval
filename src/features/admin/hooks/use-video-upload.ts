"use client";

import { useEffect, useRef } from "react";

import { useAdminSession } from "@/features/admin/hooks/use-admin-session";
import { setVideo, type VideoTarget } from "@/features/admin/services/admin-catalog.client";
import type { VideoDoc } from "@/features/catalog/schemas/catalog.schema";
import { useStreamUpload, type UploadedIds } from "@/features/streaming/hooks/use-stream-upload";
import { getAdminVideo } from "@/features/streaming/services/stream-api.client";
import { streamSourceFor } from "@/features/streaming/source";
import type { StreamVideo, UploadMetadata } from "@/features/streaming/types";

/** The catalogue entry for a video hosted by the streaming API. */
function streamVideoDoc(ids: UploadedIds, status: VideoDoc["status"]): VideoDoc {
  return {
    provider: "stream",
    status,
    url: streamSourceFor(ids.videoId),
    // Posters from the streaming API are signed and expire, so none is stored.
    thumbnailUrl: null,
    videoId: ids.videoId,
    uploadId: ids.uploadId,
    credit: null,
  };
}

/** Real length of a ready video, to keep the catalogue's episode durations accurate. */
async function durationOf(videoId: string): Promise<{ durationSeconds?: number }> {
  const video = await getAdminVideo(videoId).catch(() => null);
  return video?.duration ? { durationSeconds: video.duration } : {};
}

/**
 * Uploads a file for one episode, film or Short to the streaming API and keeps the catalogue in
 * step: "processing" once the file is stored, then "ready" (with the real duration) or "failed".
 * Reopening the page while it still processes picks the job up again.
 */
export function useVideoUpload(
  target: VideoTarget,
  current: VideoDoc | null | undefined,
  metadata: UploadMetadata,
) {
  const { uploadsEnabled } = useAdminSession();
  // Callbacks fire after renders; they write to the latest target.
  const targetRef = useRef(target);
  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  const upload = useStreamUpload({
    onUploaded: (ids) => void setVideo(targetRef.current, streamVideoDoc(ids, "processing")),
    onCompleted: (ids) =>
      void durationOf(ids.videoId).then((extra) =>
        setVideo(targetRef.current, streamVideoDoc(ids, "ready"), extra),
      ),
    onFailed: (ids) => void setVideo(targetRef.current, streamVideoDoc(ids, "failed")),
  });

  // Resume following a video that was still processing when the page was last open.
  const { follow } = upload;
  const pendingVideoId = current?.status === "processing" ? current.videoId : null;
  const pendingUploadId = current?.status === "processing" ? current.uploadId : null;
  useEffect(() => {
    if (pendingVideoId && pendingUploadId && uploadsEnabled) {
      follow({ videoId: pendingVideoId, uploadId: pendingUploadId });
    }
  }, [pendingVideoId, pendingUploadId, uploadsEnabled, follow]);

  const start = (file: File) => {
    if (uploadsEnabled) void upload.start(file, metadata);
  };

  /** Re-processes the last failed upload of this slot, from the file the server kept. */
  const retryIds: UploadedIds | null =
    upload.state.phase === "failed"
      ? upload.state.ids
      : current?.status === "failed" && current.videoId && current.uploadId
        ? { videoId: current.videoId, uploadId: current.uploadId }
        : null;
  const retry = () => {
    if (retryIds) void upload.retry(retryIds);
  };

  /** Uses a video already on the streaming API (e.g. uploaded from the Videos page). */
  const attach = async (video: StreamVideo) => {
    const ids = { videoId: video.id, uploadId: video.uploadId ?? "" };
    const extra = video.duration ? { durationSeconds: video.duration } : {};
    await setVideo(targetRef.current, streamVideoDoc(ids, "ready"), extra);
  };

  return {
    state: upload.state,
    start,
    cancel: upload.cancel,
    retry: retryIds ? retry : null,
    attach,
    canUpload: uploadsEnabled,
  };
}
