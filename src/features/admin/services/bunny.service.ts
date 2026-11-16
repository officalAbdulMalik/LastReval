import "server-only";

import { createHash } from "node:crypto";

import { z } from "zod";

import type { EncodingState, VideoUploadTicket } from "@/features/admin/types";
import { bunnyConfig, type BunnyConfig } from "@/lib/env";
import { bunnySecrets, type BunnySecrets } from "@/lib/server-env";

const STREAM_API = "https://video.bunnycdn.com";
/** How long a signed upload stays valid. Large files on slow links need hours. */
const UPLOAD_SIGNATURE_LIFETIME_SECONDS = 24 * 60 * 60;

// Bunny Stream video status codes (see Bunny's "Get Video" API).
const STATUS_FINISHED = 4;
const STATUS_ERROR = 5;
const STATUS_UPLOAD_FAILED = 6;

const createdVideoSchema = z.object({ guid: z.string().min(1) });

const videoInfoSchema = z.object({
  status: z.number().int(),
  length: z.number().min(0),
  encodeProgress: z.number().min(0).max(100),
});

/** A failure whose message is safe to show the admin. */
export class BunnyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BunnyError";
  }
}

type Bunny = { config: BunnyConfig; secrets: BunnySecrets };

/** True when both the public Bunny settings and the server keys are filled in. */
export const bunnyUploadsConfigured = Boolean(bunnyConfig && bunnySecrets);

function requireBunny(): Bunny {
  if (!bunnyConfig || !bunnySecrets) throw new BunnyError("Uploads aren’t set up on the server.");
  return { config: bunnyConfig, secrets: bunnySecrets };
}

async function bunnyFetch(url: string, init: RequestInit, failure: string): Promise<Response> {
  const response = await fetch(url, { ...init, cache: "no-store" });
  if (response.status === 401) {
    console.error("Bunny rejected the server key", url);
    throw new BunnyError("Bunny rejected the server’s key. Check the values in .env.local.");
  }
  if (!response.ok) {
    console.error("Bunny request failed", response.status, url);
    throw new BunnyError(failure);
  }
  return response;
}

/** Creates an empty video in the library and signs a browser upload for it. */
export async function createVideoUpload(title: string): Promise<VideoUploadTicket> {
  const { config, secrets } = requireBunny();
  const response = await bunnyFetch(
    `${STREAM_API}/library/${config.libraryId}/videos`,
    {
      method: "POST",
      headers: { AccessKey: secrets.streamApiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    },
    "Couldn’t create the video on Bunny.",
  );
  const parsed = createdVideoSchema.safeParse(await response.json());
  if (!parsed.success) throw new BunnyError("Bunny sent an unexpected reply.");

  const videoId = parsed.data.guid;
  const expires = Math.floor(Date.now() / 1000) + UPLOAD_SIGNATURE_LIFETIME_SECONDS;
  const signature = createHash("sha256")
    .update(`${config.libraryId}${secrets.streamApiKey}${expires}${videoId}`)
    .digest("hex");
  return { videoId, signature, expires };
}

/** Bunny's encoding progress for an uploaded video. */
export async function getEncodingState(videoId: string): Promise<EncodingState> {
  const { config, secrets } = requireBunny();
  const response = await bunnyFetch(
    `${STREAM_API}/library/${config.libraryId}/videos/${encodeURIComponent(videoId)}`,
    { headers: { AccessKey: secrets.streamApiKey } },
    "Couldn’t check the video on Bunny.",
  );
  const parsed = videoInfoSchema.safeParse(await response.json());
  if (!parsed.success) throw new BunnyError("Bunny sent an unexpected reply.");

  const { status, length, encodeProgress } = parsed.data;
  if (status === STATUS_FINISHED) return { state: "ready", durationSeconds: length };
  if (status === STATUS_ERROR || status === STATUS_UPLOAD_FAILED) return { state: "failed" };
  return { state: "processing", progress: encodeProgress / 100 };
}

/** Uploads an image to the storage zone and returns its public CDN URL. */
export async function uploadImage(path: string, file: File): Promise<string> {
  const { config, secrets } = requireBunny();
  await bunnyFetch(
    `https://${config.storageHostname}/${config.storageZone}/${path}`,
    {
      method: "PUT",
      headers: { AccessKey: secrets.storagePassword, "Content-Type": "application/octet-stream" },
      body: file,
    },
    "Couldn’t upload the image to Bunny.",
  );
  return `https://${config.imagesCdnHostname}/${path}`;
}
