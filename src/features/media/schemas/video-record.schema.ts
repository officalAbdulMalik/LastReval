import { z } from "zod";

import { videoStatusSchema } from "@/features/catalog/schemas/catalog.schema";

/** Who may watch a video in full: everyone (Shorts) or only viewers with a pass. */
export const videoAccessSchema = z.enum(["free", "pass"]);

/**
 * `videos/{videoId}`: one uploaded video and its encoding state. Written only by the website's
 * server and the encoder job (worker/); admins read it to follow encoding.
 */
export const videoRecordSchema = z.object({
  status: videoStatusSchema,
  access: videoAccessSchema,
  /** Encoding progress, 0–1. */
  progress: z.number().min(0).max(1),
  durationSeconds: z.number().min(0).nullable(),
  /** Public poster frame, set once encoding finishes. */
  thumbnailUrl: z.string().nullable(),
  /** Why encoding failed, for the admin. */
  error: z.string().nullable(),
});

export type VideoAccess = z.infer<typeof videoAccessSchema>;
export type VideoRecord = z.infer<typeof videoRecordSchema>;
