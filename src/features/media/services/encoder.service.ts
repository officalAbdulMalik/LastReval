import "server-only";

import { MediaError } from "@/features/media/services/media-error";
import { getGoogleAccessToken, googleProjectId } from "@/lib/google-cloud";
import { mediaSettings } from "@/lib/server-env";

const CLOUD_RUN_API = "https://run.googleapis.com/v2";

/**
 * Starts one run of the encoder Cloud Run job (worker/) for this video. The job reports its
 * progress and result in `videos/{videoId}`.
 */
export async function startEncoding(videoId: string): Promise<void> {
  const token = await getGoogleAccessToken();
  if (!mediaSettings || !googleProjectId || !token) {
    throw new MediaError("Video encoding isn’t set up on the server.");
  }
  const { encoderRegion, encoderJob } = mediaSettings;
  const url = `${CLOUD_RUN_API}/projects/${googleProjectId}/locations/${encoderRegion}/jobs/${encoderJob}:run`;

  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      overrides: { containerOverrides: [{ env: [{ name: "VIDEO_ID", value: videoId }] }] },
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    console.error("Starting the encoder job failed", response.status, await response.text());
    throw new MediaError("Couldn’t start encoding. Try again in a minute.");
  }
}
