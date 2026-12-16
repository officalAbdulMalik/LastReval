import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { MediaError } from "@/features/media/services/media-error";
import {
  videoRecordSchema,
  type VideoAccess,
  type VideoRecord,
} from "@/features/media/schemas/video-record.schema";
import { getAdminFirestore } from "@/lib/firebase-admin";

const VIDEOS = "videos";

function videos() {
  const firestore = getAdminFirestore();
  if (!firestore) throw new MediaError("Video storage isn’t set up on the server.");
  return firestore.collection(VIDEOS);
}

export async function createVideoRecord(input: {
  videoId: string;
  title: string;
  access: VideoAccess;
}): Promise<void> {
  await videos().doc(input.videoId).create({
    title: input.title,
    status: "uploading",
    access: input.access,
    progress: 0,
    durationSeconds: null,
    thumbnailUrl: null,
    error: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
}

/** The video's record, or null if it doesn't exist or isn't valid. */
export async function getVideoRecord(videoId: string): Promise<VideoRecord | null> {
  const snapshot = await videos().doc(videoId).get();
  const parsed = videoRecordSchema.safeParse(snapshot.data());
  return parsed.success ? parsed.data : null;
}

export async function markVideoProcessing(videoId: string): Promise<void> {
  await videos().doc(videoId).update({
    status: "processing",
    progress: 0,
    updatedAt: FieldValue.serverTimestamp(),
  });
}

export async function markVideoFailed(videoId: string, error: string): Promise<void> {
  await videos().doc(videoId).update({
    status: "failed",
    error,
    updatedAt: FieldValue.serverTimestamp(),
  });
}
