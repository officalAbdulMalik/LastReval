"use server";

import { headers } from "next/headers";

import {
  backdropUploadSchema,
  finishVideoUploadSchema,
  IMAGE_EXTENSIONS,
  startVideoUploadSchema,
} from "@/features/admin/schemas/media-upload.schema";
import { isAdminToken } from "@/features/admin/services/admin-auth.service";
import type { VideoAccess } from "@/features/media/schemas/video-record.schema";
import { MediaError } from "@/features/media/services/media-error";
import { savePublicImage } from "@/features/media/services/media-storage.service";
import {
  createVideoUpload,
  finishVideoUpload,
} from "@/features/media/services/video-upload.service";
import type { VideoUploadTicket } from "@/features/media/types";
import type { ActionResult } from "@/types/action-result";

const INVALID_INPUT = "That request wasn’t valid. Reload the page and try again.";
const NOT_ADMIN = "Your admin sign-in has expired. Sign in again.";
const GENERIC_ERROR = "Something went wrong. Check your connection and try again.";

/** Runs a media call for a verified admin and maps failures to safe messages. */
async function asAdmin<T>(idToken: string, run: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    if (!(await isAdminToken(idToken))) return { ok: false, error: NOT_ADMIN };
    return { ok: true, data: await run() };
  } catch (error) {
    if (error instanceof MediaError) return { ok: false, error: error.message };
    console.error("Admin media action failed", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

/** Creates the video and returns the upload session the browser sends the file to. */
export async function startVideoUploadAction(input: {
  idToken: string;
  title: string;
  access: VideoAccess;
  contentType: string;
}): Promise<ActionResult<VideoUploadTicket>> {
  const parsed = startVideoUploadSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID_INPUT };
  // The upload session only answers this site's browser requests (CORS).
  const origin = (await headers()).get("origin");
  const { idToken, title, access, contentType } = parsed.data;
  return asAdmin(idToken, () => createVideoUpload({ title, access, contentType, origin }));
}

/** Called once the browser has sent the whole file: starts encoding. */
export async function finishVideoUploadAction(input: {
  idToken: string;
  videoId: string;
}): Promise<ActionResult<null>> {
  const parsed = finishVideoUploadSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID_INPUT };
  return asAdmin(parsed.data.idToken, async () => {
    await finishVideoUpload(parsed.data.videoId);
    return null;
  });
}

/** Stores a title's background image and returns its public address. */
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
  // A new name each time, so browsers never show a stale copy.
  const path = `backdrops/${showId}-${Date.now()}.${extension}`;
  return asAdmin(idToken, () => savePublicImage(path, file));
}
