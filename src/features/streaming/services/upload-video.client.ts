import { freshPartsSchema, uploadInitSchema } from "@/features/streaming/schemas/stream-api.schema";
import type { UploadMetadata, UploadProgress } from "@/features/streaming/types";

// The streaming API's tested upload helper, typed. Uploads go straight to Backblaze in parallel
// chunks (never through the API server or this site), with retries, progress and cancel.
// Processing then runs on the server. Keep the logic in step with the backend's helper.

type UploadVideoOptions = {
  apiBase: string;
  getToken?: () => Promise<string>;
  file: File;
  metadata: UploadMetadata;
  onProgress?: (progress: UploadProgress) => void;
  signal?: AbortSignal;
  concurrency?: number;
  maxRetries?: number;
  headers?: Record<string, string>;
};

type CompletedPart = { partNumber: number; etag: string };

export async function uploadVideo({
  apiBase,
  getToken,
  file,
  metadata,
  onProgress = () => {},
  signal,
  concurrency = 4,
  maxRetries = 4,
  headers = {},
}: UploadVideoOptions): Promise<{ uploadId: string; videoId: string }> {
  const api = async (
    path: string,
    body: unknown,
    { cancellable = true }: { cancellable?: boolean } = {},
  ): Promise<unknown> => {
    const res = await fetch(`${apiBase}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers,
        ...(getToken && { Authorization: `Bearer ${await getToken()}` }),
      },
      body: JSON.stringify(body),
      ...(cancellable && { signal }),
    });
    const json: unknown = await res.json().catch(() => ({}));
    const failed =
      typeof json === "object" && json !== null && "status" in json && json.status === false;
    if (!res.ok || failed) {
      const message =
        typeof json === "object" && json !== null && "message" in json ? json.message : null;
      throw new Error(typeof message === "string" ? message : `Request failed (${res.status})`);
    }
    return json;
  };

  // 1) init
  const init = uploadInitSchema.parse(
    await api("/api/upload/video/init", {
      fileName: file.name,
      fileSize: file.size,
      contentType: file.type || "application/octet-stream",
      ...metadata,
    }),
  );
  const { uploadId, videoId, partSize } = init.upload;
  const urls = new Map(init.upload.parts.map((p) => [p.partNumber, p.url]));

  // 2) upload parts in parallel
  const loaded = new Map<number, number>();
  const report = () => {
    const sent = [...loaded.values()].reduce((a, b) => a + b, 0);
    onProgress({
      phase: "uploading",
      loadedBytes: sent,
      totalBytes: file.size,
      percent: Math.min(100, Math.round((sent / file.size) * 100)),
    });
  };

  const putPart = async (partNumber: number): Promise<CompletedPart> => {
    const start = (partNumber - 1) * partSize;
    const blob = file.slice(start, Math.min(start + partSize, file.size));
    for (let attempt = 1; ; attempt++) {
      try {
        const res = await fetch(urls.get(partNumber) ?? "", { method: "PUT", body: blob, signal });
        if (res.status === 403 && attempt <= maxRetries) {
          // URL probably expired (very long upload): get a fresh one and retry.
          const fresh = freshPartsSchema.parse(
            await api(`/api/upload/video/${uploadId}/parts`, { partNumbers: [partNumber] }),
          );
          urls.set(partNumber, fresh.upload.parts[0].url);
          throw new Error("expired");
        }
        if (!res.ok) throw new Error(`Part ${partNumber} failed: HTTP ${res.status}`);
        const etag = res.headers.get("ETag");
        if (!etag) throw new Error('No ETag header — Backblaze CORS must expose "ETag"');
        loaded.set(partNumber, blob.size);
        report();
        return { partNumber, etag };
      } catch (err) {
        if (signal && signal.aborted) throw err;
        if (attempt > maxRetries) throw err;
        await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
      }
    }
  };

  const queue = [...urls.keys()];
  const done: CompletedPart[] = [];
  try {
    await Promise.all(
      Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
        while (queue.length) {
          const next = queue.shift();
          if (next !== undefined) done.push(await putPart(next));
        }
      }),
    );
  } catch (err) {
    await api(`/api/upload/video/${uploadId}/abort`, {}, { cancellable: false }).catch(() => {});
    throw err;
  }

  // 3) complete -> server starts processing
  await api(`/api/upload/video/${uploadId}/complete`, {
    parts: done.sort((a, b) => a.partNumber - b.partNumber),
  });
  return { uploadId, videoId };
}
