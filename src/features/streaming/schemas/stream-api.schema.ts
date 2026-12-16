import { z } from "zod";

export const STREAM_VIDEO_TYPES = ["film", "episode", "teaser"] as const;
export const STREAM_VIDEO_STATUSES = ["uploading", "processing", "ready", "failed"] as const;
export const UPLOAD_STATUSES = [
  "awaiting_upload",
  "queued",
  "transcoding",
  "uploading",
  "completed",
  "failed",
  "cancelled",
] as const;

const isoDate = z.string().min(1);

/** A video as the streaming API returns it from its list and get endpoints. */
export const streamVideoSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  description: z.string().nullish(),
  type: z.enum(STREAM_VIDEO_TYPES),
  seriesId: z.string().nullish(),
  seasonNumber: z.number().int().nullish(),
  episodeNumber: z.number().int().nullish(),
  isFree: z.boolean(),
  status: z.enum(STREAM_VIDEO_STATUSES),
  /** Signed, expires within a day: never stored. */
  posterUrl: z.string().nullish(),
  resolutions: z.array(z.number().int()).nullish(),
  duration: z.number().nullish(),
  width: z.number().nullish(),
  height: z.number().nullish(),
  orientation: z.enum(["portrait", "landscape", "square"]).nullish(),
  createdAt: isoDate.nullish(),
  updatedAt: isoDate.nullish(),
  // Admin endpoints only.
  uploadId: z.string().nullish(),
  error: z.string().nullish(),
});

export const videoListSchema = z.object({
  videos: z.array(streamVideoSchema),
  nextCursor: z.string().nullish(),
});

export const videoEnvelopeSchema = z.object({ video: streamVideoSchema });

export const playbackSchema = z.object({
  playback: z.object({
    videoId: z.string(),
    playbackUrl: z.string().min(1),
    /** The stream's format, e.g. `application/vnd.apple.mpegurl` (not the video's type). */
    type: z.string(),
    expiresAt: isoDate.nullish(),
    resolutions: z.array(z.number().int()).nullish(),
    duration: z.number().nullish(),
    orientation: z.enum(["portrait", "landscape", "square"]).nullish(),
    posterUrl: z.string().nullish(),
  }),
});

export const watchProgressSchema = z.object({
  progress: z.object({
    seconds: z.number().min(0),
    percentage: z.number().min(0),
    isCompleted: z.boolean().optional(),
  }),
});

export const continueWatchingSchema = z.object({
  videos: z.array(
    streamVideoSchema.extend({
      progress: z.object({
        seconds: z.number().min(0),
        percentage: z.number().min(0),
        updatedAt: isoDate.nullish(),
      }),
    }),
  ),
});

export const uploadInitSchema = z.object({
  upload: z.object({
    uploadId: z.string().min(1),
    videoId: z.string().min(1),
    partSize: z.number().int().positive(),
    partCount: z.number().int().positive(),
    urlsExpireInSeconds: z.number().optional(),
    parts: z.array(z.object({ partNumber: z.number().int(), url: z.string().min(1) })),
  }),
});

export const freshPartsSchema = z.object({
  upload: z.object({
    parts: z.array(z.object({ partNumber: z.number().int(), url: z.string().min(1) })).min(1),
  }),
});

export const uploadStatusSchema = z.object({
  uploadStatus: z.object({
    status: z.enum(UPLOAD_STATUSES),
    stage: z.string().nullish(),
    progress: z.number().min(0).max(100).nullish(),
    message: z.string().nullish(),
    error: z.string().nullish(),
  }),
});

const MEGABYTE = 1024 * 1024;
const GIGABYTE = 1024 * MEGABYTE;
/** Largest video file the streaming API accepts. */
export const MAX_VIDEO_BYTES = 10 * GIGABYTE;
/** Largest custom poster image. */
export const MAX_POSTER_BYTES = 10 * MEGABYTE;
export const POSTER_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const VIDEO_EXTENSION = /\.(mp4|mov|mkv|webm|avi)$/i;

/** A file the streaming API will take: a video type or a known video extension, up to 10 GB. */
export const videoFileSchema = z
  .instanceof(File)
  .refine(
    (file) => file.type.startsWith("video/") || VIDEO_EXTENSION.test(file.name),
    "Choose a video file (MP4, MOV, MKV, WebM or AVI).",
  )
  .refine((file) => file.size > 0 && file.size <= MAX_VIDEO_BYTES, "Choose a video under 10 GB.");

export const posterFileSchema = z
  .instanceof(File)
  .refine(
    (file) => (POSTER_TYPES as readonly string[]).includes(file.type),
    "Use a JPG, PNG or WebP image.",
  )
  .refine((file) => file.size <= MAX_POSTER_BYTES, "Choose an image under 10 MB.");

/** What describes a new upload. `seriesId` is the site's own title id and required for episodes. */
export const uploadMetadataSchema = z
  .object({
    title: z.string().trim().min(1, "Give the video a title.").max(200),
    description: z.string().trim().max(2000).optional(),
    type: z.enum(STREAM_VIDEO_TYPES),
    seriesId: z.string().min(1).optional(),
    seasonNumber: z.number().int().min(1).optional(),
    episodeNumber: z.number().int().min(1).optional(),
    isFree: z.boolean().optional(),
  })
  .refine((meta) => meta.type !== "episode" || meta.seriesId, {
    message: "Choose the series this episode belongs to.",
    path: ["seriesId"],
  });

export const videoPatchSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(2000).optional(),
  isFree: z.boolean().optional(),
  seriesId: z.string().min(1).optional(),
  seasonNumber: z.number().int().min(1).optional(),
  episodeNumber: z.number().int().min(1).optional(),
});
