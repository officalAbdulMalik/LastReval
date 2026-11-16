import { Upload } from "tus-js-client";

import type { VideoUploadTicket } from "@/features/admin/types";
import type { VideoDoc } from "@/features/catalog/schemas/catalog.schema";
import type { BunnyConfig } from "@/lib/env";

const TUS_ENDPOINT = "https://video.bunnycdn.com/tusupload";
const RETRY_DELAYS_MS = [0, 3000, 5000, 10_000, 20_000, 60_000];

/** Where a Bunny Stream video plays from: its adaptive HLS playlist and poster frame. */
export function bunnyVideoDoc(
  config: BunnyConfig,
  videoId: string,
  status: VideoDoc["status"],
): VideoDoc {
  const base = `https://${config.streamCdnHostname}/${videoId}`;
  return {
    provider: "bunny",
    status,
    url: `${base}/playlist.m3u8`,
    thumbnailUrl: `${base}/thumbnail.jpg`,
    bunnyVideoId: videoId,
    credit: null,
  };
}

/**
 * Uploads the file straight from the browser to Bunny in resumable chunks, using a ticket the
 * server signed for this one video (the API key itself never reaches the browser).
 * Returns a function that cancels the upload.
 */
export function uploadBunnyVideo(
  config: BunnyConfig,
  ticket: VideoUploadTicket,
  file: File,
  handlers: { onProgress: (fraction: number) => void; onDone: () => void; onError: () => void },
): () => void {
  const upload = new Upload(file, {
    endpoint: TUS_ENDPOINT,
    retryDelays: RETRY_DELAYS_MS,
    // Resume state stays in memory; nothing about the upload is written to browser storage.
    storeFingerprintForResuming: false,
    headers: {
      AuthorizationSignature: ticket.signature,
      AuthorizationExpire: String(ticket.expires),
      VideoId: ticket.videoId,
      LibraryId: config.libraryId,
    },
    metadata: { filetype: file.type, title: file.name },
    onProgress: (sent, total) => handlers.onProgress(total > 0 ? sent / total : 0),
    onSuccess: handlers.onDone,
    onError: handlers.onError,
  });
  upload.start();
  return () => void upload.abort();
}
