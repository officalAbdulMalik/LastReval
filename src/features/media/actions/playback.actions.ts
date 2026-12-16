"use server";

import { MediaError } from "@/features/media/services/media-error";
import { getPlaybackUrl } from "@/features/media/services/playback-access.service";
import { playbackRequestSchema } from "@/features/media/schemas/playback.schema";
import type { ActionResult } from "@/types/action-result";

const GENERIC_ERROR = "This video can’t play right now. Try again in a moment.";

/** A short-lived, signed address the player loads the video from. */
export async function getPlaybackUrlAction(input: {
  videoId: string;
  idToken: string | null;
}): Promise<ActionResult<string>> {
  const parsed = playbackRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: GENERIC_ERROR };
  try {
    return { ok: true, data: await getPlaybackUrl(parsed.data) };
  } catch (error) {
    if (error instanceof MediaError) return { ok: false, error: error.message };
    console.error("Creating a playback link failed", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}
