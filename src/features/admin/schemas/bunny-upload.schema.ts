import { z } from "zod";

const MEGABYTE = 1024 * 1024;
/** Largest background image the admin accepts. next.config.ts allows a little more for the request. */
export const MAX_IMAGE_BYTES = 5 * MEGABYTE;

/** Accepted image types and the file extension each is stored under. */
export const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

const idTokenSchema = z.string().min(1);

export const startVideoUploadSchema = z.object({
  idToken: idTokenSchema,
  title: z.string().trim().min(1).max(200),
});

export const encodingStateSchema = z.object({
  idToken: idTokenSchema,
  videoId: z.string().regex(/^[0-9a-f-]{36}$/i),
});

export const backdropUploadSchema = z.object({
  idToken: idTokenSchema,
  showId: z.string().regex(/^[a-z0-9-]{1,80}$/),
  file: z
    .instanceof(File)
    .refine((file) => file.size > 0 && file.size <= MAX_IMAGE_BYTES, "Choose an image under 5 MB.")
    .refine((file) => file.type in IMAGE_EXTENSIONS, "Use a JPG, PNG or WebP image."),
});
