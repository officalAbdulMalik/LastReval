import { z } from "zod";

import { getIdToken, getOptionalIdToken } from "@/features/auth/services/auth.client";
import {
  continueWatchingSchema,
  playbackSchema,
  uploadStatusSchema,
  videoEnvelopeSchema,
  videoListSchema,
  watchProgressSchema,
} from "@/features/streaming/schemas/stream-api.schema";
import type {
  AdminVideoFilters,
  ContinueWatchingVideo,
  Playback,
  StreamVideo,
  StreamVideoType,
  UploadStatus,
  VideoPage,
  VideoPatch,
} from "@/features/streaming/types";
import { streamApiUrl } from "@/lib/env";

const NOT_CONFIGURED = "Streaming isn’t set up on this site yet.";
const UNREADABLE = "The streaming service sent an unexpected reply. Try again.";
const OFFLINE = "Couldn’t reach the streaming service. Check your connection and try again.";
const DEFAULT_PAGE_SIZE = 20;

/** A failed streaming API call. `message` is the API's own, human-readable text. */
export class StreamApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "StreamApiError";
  }
}

/** Whose token a call sends: none, the viewer's if signed in, or a signed-in user's (required). */
type AuthMode = "none" | "optional" | "required";

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  auth?: AuthMode;
  json?: unknown;
  form?: FormData;
  signal?: AbortSignal;
};

/** The configured API base, or an error explaining that streaming isn't set up. */
export function requireStreamApiUrl(): string {
  if (!streamApiUrl) throw new StreamApiError(0, NOT_CONFIGURED);
  return streamApiUrl;
}

async function tokenFor(auth: AuthMode): Promise<string | null> {
  if (auth === "none") return null;
  if (auth === "optional") return getOptionalIdToken();
  try {
    return await getIdToken();
  } catch {
    throw new StreamApiError(401, "Sign in to continue.");
  }
}

function messageOf(body: unknown): string | null {
  if (typeof body !== "object" || body === null || !("message" in body)) return null;
  return typeof body.message === "string" ? body.message : null;
}

/** Calls the API and returns its validated payload. */
async function request<T>(path: string, schema: z.ZodType<T>, options: RequestOptions = {}) {
  const base = requireStreamApiUrl();
  const { method = "GET", auth = "none", json, form, signal } = options;
  const token = await tokenFor(auth);
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      method,
      headers,
      body: form ?? (json === undefined ? undefined : JSON.stringify(json)),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new StreamApiError(0, OFFLINE);
  }

  const body: unknown = await response.json().catch(() => null);
  const failed =
    typeof body === "object" && body !== null && "status" in body && body.status === false;
  if (!response.ok || failed) {
    throw new StreamApiError(
      response.status,
      messageOf(body) ?? `Request failed (${response.status})`,
    );
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new StreamApiError(response.status, UNREADABLE);
  return parsed.data;
}

function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

function toPage(data: z.infer<typeof videoListSchema>): VideoPage {
  return { videos: data.videos, nextCursor: data.nextCursor ?? null };
}

const encode = encodeURIComponent;

// ---------- Viewer ----------

/** Ready videos, newest first. */
export async function listVideos(
  filters: { type?: StreamVideoType; seriesId?: string; cursor?: string; limit?: number } = {},
): Promise<VideoPage> {
  const { limit = DEFAULT_PAGE_SIZE, ...rest } = filters;
  const data = await request(`/api/videos${query({ ...rest, limit })}`, videoListSchema, {
    auth: "optional",
  });
  return toPage(data);
}

export async function getVideo(videoId: string): Promise<StreamVideo> {
  const data = await request(`/api/videos/${encode(videoId)}`, videoEnvelopeSchema, {
    auth: "optional",
  });
  return data.video;
}

/** A fresh, short-lived HLS address. Never stored: ask again each time the player opens. */
export async function getPlayback(videoId: string): Promise<Playback> {
  const data = await request(`/api/stream/${encode(videoId)}/play`, playbackSchema, {
    auth: "optional",
  });
  return data.playback;
}

export async function getWatchProgress(videoId: string) {
  const data = await request(`/api/watch-progress/${encode(videoId)}`, watchProgressSchema, {
    auth: "required",
  });
  return data.progress;
}

export async function saveWatchProgress(videoId: string, seconds: number): Promise<void> {
  await request("/api/watch-progress", watchProgressSchema, {
    method: "POST",
    auth: "required",
    json: { videoId, seconds: Math.max(0, Math.floor(seconds)) },
  });
}

export async function getContinueWatching(
  limit = DEFAULT_PAGE_SIZE,
): Promise<ContinueWatchingVideo[]> {
  const data = await request(
    `/api/watch-progress/continue-watching${query({ limit })}`,
    continueWatchingSchema,
    { auth: "required" },
  );
  return data.videos;
}

// ---------- Admin (the token must carry the `admin: true` claim) ----------

export async function listAdminVideos(
  filters: AdminVideoFilters & { cursor?: string; limit?: number } = {},
): Promise<VideoPage> {
  const { limit = DEFAULT_PAGE_SIZE, ...rest } = filters;
  const data = await request(`/api/videos/admin/all${query({ ...rest, limit })}`, videoListSchema, {
    auth: "required",
  });
  return toPage(data);
}

export async function getAdminVideo(videoId: string): Promise<StreamVideo> {
  const data = await request(`/api/videos/admin/${encode(videoId)}`, videoEnvelopeSchema, {
    auth: "required",
  });
  return data.video;
}

export async function updateVideo(videoId: string, patch: VideoPatch): Promise<StreamVideo> {
  const data = await request(`/api/videos/admin/${encode(videoId)}`, videoEnvelopeSchema, {
    method: "PATCH",
    auth: "required",
    json: patch,
  });
  return data.video;
}

export async function replacePoster(videoId: string, poster: File): Promise<StreamVideo> {
  const form = new FormData();
  form.append("poster", poster);
  const data = await request(`/api/videos/admin/${encode(videoId)}/poster`, videoEnvelopeSchema, {
    method: "PUT",
    auth: "required",
    form,
  });
  return data.video;
}

export async function deleteVideo(videoId: string): Promise<void> {
  await request(`/api/videos/admin/${encode(videoId)}`, z.unknown(), {
    method: "DELETE",
    auth: "required",
  });
}

export async function getUploadStatus(uploadId: string): Promise<UploadStatus> {
  const data = await request(`/api/upload/status/${encode(uploadId)}`, uploadStatusSchema, {
    auth: "required",
  });
  return data.uploadStatus;
}

/** Re-runs processing of a failed upload from the source the server kept. */
export async function retryUpload(uploadId: string): Promise<void> {
  await request(`/api/upload/${encode(uploadId)}/retry`, z.unknown(), {
    method: "POST",
    auth: "required",
  });
}
