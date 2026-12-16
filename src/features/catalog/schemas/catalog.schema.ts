import { z } from "zod";

// Shapes of the catalogue documents in Firestore. They mirror `firestore.rules`, which
// enforce the same limits on every write; parsing here guards readers against bad data.

export const GENRES = [
  "Drama",
  "Horror",
  "Fantasy",
  "Romance",
  "Mystery",
  "Action",
  "Sci-Fi",
  "Comedy",
  "Kids",
  "Slice of Life",
] as const;

export const AGE_RATINGS = ["All", "7+", "13+", "16+", "18+"] as const;

export const HIGHLIGHTS = ["New", "New episodes"] as const;

export const VIDEO_STATUSES = ["uploading", "processing", "ready", "failed"] as const;

export const LANDSCAPES = ["city", "hills", "house", "tower", "trees"] as const;

export const HAND_DRAWN_SCENES = ["lantern-keeper", "neon-rain", "glass-crown", "orbit"] as const;

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export const genreSchema = z.enum(GENRES);
export const ageRatingSchema = z.enum(AGE_RATINGS);
export const highlightSchema = z.enum(HIGHLIGHTS);
export const videoStatusSchema = z.enum(VIDEO_STATUSES);

export const showArtSchema = z.union([
  z.object({ scene: z.enum(HAND_DRAWN_SCENES) }),
  z.object({
    scene: z.literal("landscape"),
    landscape: z.enum(LANDSCAPES),
    palette: z.object({
      light: z.string().regex(HEX_COLOR),
      mid: z.string().regex(HEX_COLOR),
      deep: z.string().regex(HEX_COLOR),
    }),
  }),
]);

/**
 * A video hosted by the streaming API (`stream`; `url` is `stream:<videoId>`, which the player
 * resolves to a short-lived HLS address), or a plain file URL (the bundled samples).
 */
export const videoDocSchema = z.object({
  provider: z.enum(["stream", "url"]),
  status: videoStatusSchema,
  url: z.string().max(500),
  thumbnailUrl: z.string().max(500).nullish(),
  /** The streaming API's video id. */
  videoId: z.string().max(80).nullish(),
  /** The streaming API's upload job, to follow or retry its processing. */
  uploadId: z.string().max(80).nullish(),
  credit: z.string().max(200).nullish(),
});

/** Providers this site no longer streams from: Bunny Stream, then its own Cloud Storage pipeline. */
const RETIRED_PROVIDERS: readonly unknown[] = ["bunny", "gcs"];

/**
 * Videos from a retired provider no longer play. They read as "no video", so the title stays
 * listed in the admin and a new file can be uploaded in its place.
 */
function withoutRetiredVideo(value: unknown): unknown {
  const retired =
    typeof value === "object" &&
    value !== null &&
    "provider" in value &&
    RETIRED_PROVIDERS.includes(value.provider);
  return retired ? null : value;
}

/** Where backdrop images are served from; next.config.ts allows the same host. */
const IMAGE_HOST = "storage.googleapis.com";

/**
 * Backdrops from a retired host (the old Bunny CDN) no longer load. They read as "no image", so
 * the title shows its drawn artwork until a new image is uploaded.
 */
function withoutRetiredImage(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return new URL(value).hostname === IMAGE_HOST ? value : null;
  } catch {
    return null;
  }
}

const storedVideoSchema = z.preprocess(withoutRetiredVideo, videoDocSchema.nullable());

export const showDocSchema = z.object({
  title: z.string().min(1).max(120),
  synopsis: z.string().max(2000),
  format: z.enum(["series", "film"]),
  genre: genreSchema,
  ageRating: ageRatingSchema,
  year: z.number().int(),
  rating: z.number().min(0).max(5),
  viewCount: z.number().int().min(0),
  creator: z.object({ name: z.string().max(80), initials: z.string().max(4) }),
  art: showArtSchema,
  backdropUrl: z.preprocess(withoutRetiredImage, z.string().max(500).nullish()),
  highlight: highlightSchema.nullish(),
  featuredLabel: z.string().max(40).nullish(),
  featuredOrder: z.number().int().nullish(),
  topRank: z.number().int().min(1).max(10).nullish(),
  spotlight: z.boolean(),
  published: z.boolean(),
  /** Published episodes; kept in step by the admin. */
  episodeCount: z.number().int().min(0),
  runtimeMinutes: z.number().int().nullish(),
  /** Films only: the one video they play. */
  video: z.preprocess(withoutRetiredVideo, videoDocSchema.nullish()),
  mediaCredit: z.string().max(200).nullish(),
});

export const episodeDocSchema = z.object({
  season: z.number().int().min(1),
  /** Unique within the show, counting across seasons; also the document id. */
  number: z.number().int().min(1),
  title: z.string().min(1).max(120),
  synopsis: z.string().max(2000),
  durationSeconds: z.number().min(0),
  video: storedVideoSchema,
  published: z.boolean(),
});

export const shortDocSchema = z.object({
  showId: z.string(),
  caption: z.string().min(1).max(200),
  order: z.number().int(),
  video: storedVideoSchema,
  published: z.boolean(),
});

export type VideoDoc = z.infer<typeof videoDocSchema>;
export type ShowDoc = z.infer<typeof showDocSchema>;
export type EpisodeDoc = z.infer<typeof episodeDocSchema>;
export type ShortDoc = z.infer<typeof shortDocSchema>;
export type VideoStatus = z.infer<typeof videoStatusSchema>;
