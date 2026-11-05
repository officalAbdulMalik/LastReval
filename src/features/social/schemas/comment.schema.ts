import { z } from "zod";

export const MAX_COMMENT_LENGTH = 500;

/** Mirrors the Firestore rule: 1–500 characters after trimming. */
export const commentSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Write something first.")
    .max(MAX_COMMENT_LENGTH, `Keep it under ${MAX_COMMENT_LENGTH} characters.`),
});
