import type { z } from "zod";

import type {
  continueWatchingSchema,
  playbackSchema,
  streamVideoSchema,
  STREAM_VIDEO_STATUSES,
  STREAM_VIDEO_TYPES,
  uploadMetadataSchema,
  uploadStatusSchema,
  videoPatchSchema,
} from "@/features/streaming/schemas/stream-api.schema";

export type StreamVideoType = (typeof STREAM_VIDEO_TYPES)[number];
export type StreamVideoStatus = (typeof STREAM_VIDEO_STATUSES)[number];
export type StreamVideo = z.infer<typeof streamVideoSchema>;
export type Playback = z.infer<typeof playbackSchema>["playback"];
export type UploadStatus = z.infer<typeof uploadStatusSchema>["uploadStatus"];
export type UploadMetadata = z.infer<typeof uploadMetadataSchema>;
export type VideoPatch = z.infer<typeof videoPatchSchema>;
export type ContinueWatchingVideo = z.infer<typeof continueWatchingSchema>["videos"][number];

export type VideoPage = { videos: StreamVideo[]; nextCursor: string | null };

export type AdminVideoFilters = {
  status?: StreamVideoStatus;
  type?: StreamVideoType;
  seriesId?: string;
};

export type UploadProgress = {
  phase: "uploading";
  loadedBytes: number;
  totalBytes: number;
  percent: number;
};
