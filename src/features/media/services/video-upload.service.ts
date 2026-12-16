import "server-only";

import { randomUUID } from "node:crypto";

import { startEncoding } from "@/features/media/services/encoder.service";
import { MediaError } from "@/features/media/services/media-error";
import {
  createSourceUploadSession,
  sourceExists,
} from "@/features/media/services/media-storage.service";
import {
  createVideoRecord,
  getVideoRecord,
  markVideoFailed,
  markVideoProcessing,
} from "@/features/media/services/video-record.service";
import type { VideoAccess } from "@/features/media/schemas/video-record.schema";
import type { VideoUploadTicket } from "@/features/media/types";

/** Creates the video's record and a place in storage the browser uploads the file to. */
export async function createVideoUpload(input: {
  title: string;
  access: VideoAccess;
  contentType: string;
  origin: string | null;
}): Promise<VideoUploadTicket> {
  const videoId = randomUUID();
  await createVideoRecord({ videoId, title: input.title, access: input.access });
  const uploadUrl = await createSourceUploadSession({
    videoId,
    contentType: input.contentType,
    origin: input.origin,
  });
  return { videoId, uploadUrl };
}

/** Once the file is fully uploaded, hands it to the encoder. */
export async function finishVideoUpload(videoId: string): Promise<void> {
  const record = await getVideoRecord(videoId);
  if (!record) throw new MediaError("That video doesn’t exist.");
  if (record.status !== "uploading") return;
  if (!(await sourceExists(videoId))) {
    throw new MediaError("The upload didn’t finish. Choose the file again.");
  }

  await markVideoProcessing(videoId);
  try {
    await startEncoding(videoId);
  } catch (error) {
    await markVideoFailed(videoId, "Encoding couldn’t start.");
    throw error;
  }
}
