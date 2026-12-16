"use client";

import { useCallback, useRef, useState } from "react";

import type { VideoTarget } from "@/features/admin/services/admin-catalog.client";
import {
  createDraft,
  markFailed,
  publishReady,
  type SiteDestination,
  type UploadDetails,
} from "@/features/admin/services/upload-publisher.client";
import { useStreamUpload, type UploadedIds } from "@/features/streaming/hooks/use-stream-upload";
import { getAdminVideo, replacePoster } from "@/features/streaming/services/stream-api.client";
import type { UploadMetadata } from "@/features/streaming/types";
import { ROUTES } from "@/lib/constants";

/** Where the upload stands on the site, separate from the upload itself. */
export type SiteState =
  | { phase: "off" }
  | { phase: "waiting" }
  | { phase: "published"; href: string }
  | { phase: "error"; message: string };

const SITE_ERROR = "The video is on the streaming service, but adding it to the site failed";

function hrefFor(target: VideoTarget): string {
  if (target.kind === "film") return `${ROUTES.title}/${target.showId}`;
  if (target.kind === "episode") return `${ROUTES.watch}/${target.showId}/${target.number}`;
  return ROUTES.shorts;
}

function reason(error: unknown): string {
  return error instanceof Error && error.message ? `: ${error.message}` : ".";
}

/**
 * Uploads a video and, unless told not to, puts it on the site: a draft entry once the file is
 * stored, published when processing finishes. An optional custom poster is sent once it's ready.
 */
export function useUploadToSite(onChanged: () => void) {
  const [site, setSite] = useState<SiteState>({ phase: "off" });
  const [posterError, setPosterError] = useState<string | null>(null);
  const job = useRef<{
    destination: SiteDestination | null;
    details: UploadDetails;
    poster: File | null;
    draft: Promise<VideoTarget> | null;
  } | null>(null);

  const finish = async (ids: UploadedIds) => {
    const current = job.current;
    if (!current) return;
    if (current.poster) {
      const file = current.poster;
      current.poster = null;
      await replacePoster(ids.videoId, file).catch((error: unknown) =>
        setPosterError(`The video is ready, but the poster didn’t save${reason(error)}`),
      );
    }
    if (current.draft) {
      try {
        // A very short video can finish before its draft is saved.
        const target = await current.draft;
        const video = await getAdminVideo(ids.videoId).catch(() => null);
        await publishReady(target, ids, video?.duration ?? undefined);
        setSite({ phase: "published", href: hrefFor(target) });
      } catch (error) {
        setSite({ phase: "error", message: `${SITE_ERROR}${reason(error)}` });
      }
    }
    onChanged();
  };

  const upload = useStreamUpload({
    onUploaded: (ids) => {
      onChanged();
      const current = job.current;
      if (!current?.destination) return;
      current.draft = createDraft(current.destination, current.details, ids);
      current.draft.catch((error: unknown) =>
        setSite({ phase: "error", message: `${SITE_ERROR}${reason(error)}` }),
      );
    },
    onCompleted: (ids) => void finish(ids),
    onFailed: (ids) => {
      onChanged();
      void job.current?.draft?.then((target) => markFailed(target, ids)).catch(() => undefined);
    },
  });

  const start = (
    file: File,
    metadata: UploadMetadata,
    destination: SiteDestination | null,
    poster: File | null,
  ) => {
    job.current = {
      destination,
      details: { title: metadata.title, description: metadata.description ?? "" },
      poster,
      draft: null,
    };
    setSite(destination ? { phase: "waiting" } : { phase: "off" });
    setPosterError(null);
    void upload.start(file, metadata);
  };

  const { reset: resetUpload } = upload;
  const reset = useCallback(() => {
    job.current = null;
    setSite({ phase: "off" });
    setPosterError(null);
    resetUpload();
  }, [resetUpload]);

  return { upload, site, posterError, start, reset };
}
