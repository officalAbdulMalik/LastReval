"use server";

import {
  backdropUploadSchema,
  IMAGE_EXTENSIONS,
} from "@/features/admin/schemas/media-upload.schema";
import { isAdminToken } from "@/features/admin/services/admin-auth.service";
import {
  ImageStorageError,
  savePublicImage,
} from "@/features/admin/services/image-storage.service";
import type { ActionResult } from "@/types/action-result";

const INVALID_INPUT = "That request wasn’t valid. Reload the page and try again.";
const NOT_ADMIN = "Your admin sign-in has expired. Sign in again.";
const GENERIC_ERROR = "Something went wrong. Check your connection and try again.";

/** Stores a title's background image and returns its public address. Videos go to the streaming API. */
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
  try {
    if (!(await isAdminToken(idToken))) return { ok: false, error: NOT_ADMIN };
    const extension = IMAGE_EXTENSIONS[file.type as keyof typeof IMAGE_EXTENSIONS];
    // A new name each time, so browsers never show a stale copy.
    const path = `backdrops/${showId}-${Date.now()}.${extension}`;
    return { ok: true, data: await savePublicImage(path, file) };
  } catch (error) {
    if (error instanceof ImageStorageError) return { ok: false, error: error.message };
    console.error("Backdrop upload failed", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}
