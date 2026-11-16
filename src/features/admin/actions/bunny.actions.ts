"use server";

import {
  backdropUploadSchema,
  encodingStateSchema,
  IMAGE_EXTENSIONS,
  startVideoUploadSchema,
} from "@/features/admin/schemas/bunny-upload.schema";
import { isAdminToken } from "@/features/admin/services/admin-auth.service";
import {
  BunnyError,
  createVideoUpload,
  getEncodingState,
  uploadImage,
} from "@/features/admin/services/bunny.service";
import type { EncodingState, VideoUploadTicket } from "@/features/admin/types";
import type { ActionResult } from "@/types/action-result";

const INVALID_INPUT = "That request wasn’t valid. Reload the page and try again.";
const NOT_ADMIN = "Your admin sign-in has expired. Sign in again.";
const GENERIC_ERROR = "Something went wrong. Check your connection and try again.";

/** Runs a Bunny call for a verified admin and maps failures to safe messages. */
async function asAdmin<T>(idToken: string, run: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    if (!(await isAdminToken(idToken))) return { ok: false, error: NOT_ADMIN };
    return { ok: true, data: await run() };
  } catch (error) {
    if (error instanceof BunnyError) return { ok: false, error: error.message };
    console.error("Admin Bunny action failed", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

/** Creates the video on Bunny and returns a signed ticket the browser uploads with. */
export async function startVideoUploadAction(input: {
  idToken: string;
  title: string;
}): Promise<ActionResult<VideoUploadTicket>> {
  const parsed = startVideoUploadSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID_INPUT };
  return asAdmin(parsed.data.idToken, () => createVideoUpload(parsed.data.title));
}

export async function getEncodingStateAction(input: {
  idToken: string;
  videoId: string;
}): Promise<ActionResult<EncodingState>> {
  const parsed = encodingStateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID_INPUT };
  return asAdmin(parsed.data.idToken, () => getEncodingState(parsed.data.videoId));
}

/** Stores a title's background image on Bunny and returns its CDN URL. */
export async function uploadBackdropAction(form: FormData): Promise<ActionResult<string>> {
  const parsed = backdropUploadSchema.safeParse({
    idToken: form.get("idToken"),
    showId: form.get("showId"),
    file: form.get("file"),
  });
  if (!parsed.success) {
    const message = parsed.error.issues.find((issue) => issue.path[0] === "file")?.message;
    return { ok: false, error: message ?? INVALID_INPUT };
  }

  const { idToken, showId, file } = parsed.data;
  const extension = IMAGE_EXTENSIONS[file.type as keyof typeof IMAGE_EXTENSIONS];
  // A new name each time, so the CDN never serves a stale copy.
  const path = `backdrops/${showId}-${Date.now()}.${extension}`;
  return asAdmin(idToken, () => uploadImage(path, file));
}
