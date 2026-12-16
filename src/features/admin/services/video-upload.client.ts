import type { VideoDoc } from "@/features/catalog/schemas/catalog.schema";
import { playbackPathFor } from "@/features/media/constants";

/** Cloud Storage requires every chunk but the last to be a multiple of 256 KiB. */
const CHUNK_BYTES = 32 * 256 * 1024;
const RETRY_DELAYS_MS = [1000, 3000, 5000, 10_000, 20_000, 60_000];
/** Cloud Storage's "keep going" reply to a chunk of a resumable upload. */
const RESUME_INCOMPLETE = 308;

/** The catalogue entry for an uploaded video. The player asks the server for a signed link. */
export function uploadedVideoDoc(
  videoId: string,
  status: VideoDoc["status"],
  thumbnailUrl: string | null = null,
): VideoDoc {
  return {
    provider: "gcs",
    status,
    url: playbackPathFor(videoId),
    thumbnailUrl,
    videoId,
    credit: null,
  };
}

class UploadAborted extends Error {}

/** The next byte the server still needs, from a 308 reply's `Range: bytes=0-N` header. */
function nextOffset(response: Response): number {
  const last = /bytes=0-(\d+)/.exec(response.headers.get("Range") ?? "")?.[1];
  return last === undefined ? 0 : Number(last) + 1;
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      window.clearTimeout(timer);
      reject(new UploadAborted());
    });
  });
}

/** Asks how much of the file arrived. Null means the upload already completed. */
async function queryOffset(
  url: string,
  total: number,
  signal: AbortSignal,
): Promise<number | null> {
  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Range": `bytes */${total}` },
    signal,
  });
  if (response.ok) return null;
  if (response.status === RESUME_INCOMPLETE) return nextOffset(response);
  throw new Error(`Upload status check failed: ${response.status}`);
}

async function sendChunks(
  url: string,
  file: File,
  onProgress: (fraction: number) => void,
  signal: AbortSignal,
): Promise<void> {
  let offset = 0;
  let failures = 0;
  while (offset < file.size) {
    const end = Math.min(offset + CHUNK_BYTES, file.size);
    try {
      const response = await fetch(url, {
        method: "PUT",
        headers: { "Content-Range": `bytes ${offset}-${end - 1}/${file.size}` },
        body: file.slice(offset, end),
        signal,
      });
      if (response.ok) return;
      if (response.status !== RESUME_INCOMPLETE)
        throw new Error(`Chunk failed: ${response.status}`);
      offset = nextOffset(response);
      failures = 0;
      onProgress(offset / file.size);
    } catch (error) {
      if (signal.aborted) throw new UploadAborted();
      const delay = RETRY_DELAYS_MS[failures];
      if (delay === undefined) throw error;
      failures += 1;
      await wait(delay, signal);
      try {
        const resumeAt = await queryOffset(url, file.size, signal);
        if (resumeAt === null) return;
        offset = resumeAt;
      } catch {
        // Still offline: the next attempt counts as another failure.
        if (signal.aborted) throw new UploadAborted();
      }
    }
  }
}

/**
 * Sends the file from the browser straight to its Cloud Storage upload session in resumable
 * chunks, retrying through dropped connections. Returns a function that cancels the upload.
 */
export function uploadVideoFile(
  uploadUrl: string,
  file: File,
  handlers: { onProgress: (fraction: number) => void; onDone: () => void; onError: () => void },
): () => void {
  const controller = new AbortController();
  sendChunks(uploadUrl, file, handlers.onProgress, controller.signal).then(
    () => {
      handlers.onProgress(1);
      handlers.onDone();
    },
    (error: unknown) => {
      if (!(error instanceof UploadAborted)) handlers.onError();
    },
  );
  return () => controller.abort();
}
