import { z } from "zod";

import { VIDEO_ID_PATTERN } from "@/features/media/constants";

export const playbackRequestSchema = z.object({
  videoId: z.string().regex(VIDEO_ID_PATTERN),
  /** The viewer's Firebase ID token; null when signed out. */
  idToken: z.string().min(1).nullable(),
});
