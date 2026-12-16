import type { z } from "zod";

import type {
  ageRatingSchema,
  genreSchema,
  highlightSchema,
  LANDSCAPES,
  showArtSchema,
} from "@/features/catalog/schemas/catalog.schema";

export type Genre = z.infer<typeof genreSchema>;

export type Landscape = (typeof LANDSCAPES)[number];

export type ScenePalette = Extract<ShowArt, { scene: "landscape" }>["palette"];

/** Vector artwork: a hand-drawn scene, or a palette-tinted landscape silhouette. */
export type ShowArt = z.infer<typeof showArtSchema>;

export type AgeRating = z.infer<typeof ageRatingSchema>;

export type Highlight = z.infer<typeof highlightSchema>;

type ShowBase = {
  id: string;
  title: string;
  synopsis: string;
  genre: Genre;
  creator: { name: string; initials: string };
  year: number;
  ageRating: AgeRating;
  /** Average viewer rating out of 5. */
  rating: number;
  viewCount: number;
  highlight?: Highlight;
  /** Drawn fallback artwork, shown when there is no backdrop image. */
  art: ShowArt;
  /** Uploaded background image (public Cloud Storage). */
  backdropUrl?: string;
};

/** A title is either a series with episodes or a single film with a runtime. */
export type Show = ShowBase &
  ({ format: "series"; episodeCount: number } | { format: "film"; runtimeMinutes: number });

/** What the player plays: an uploaded video (signed HLS from `/api/play`), or a plain video file. */
export type VideoSource = {
  url: string;
  durationSeconds: number;
  /** Attribution required by some media licences. */
  credit?: string;
};

export type Episode = {
  season: number;
  /** Unique within the show, counting across seasons. */
  number: number;
  title: string;
  durationSeconds: number;
  videoUrl: string;
  thumbnailUrl?: string;
  credit?: string;
};

export type SpotlightShow = {
  show: Show;
  episodes: Episode[];
};

export type FeaturedShow = {
  show: Show;
  label: string;
};

export type RankedShow = {
  rank: number;
  show: Show;
};

export type ContinueWatchingItem = {
  show: Show;
  /** 0 for films. */
  episode: number;
  timeLeft: string;
  progress: number;
};

/** A vertical clip cut from a show, for the Shorts feed. */
export type Short = {
  id: string;
  show: Show;
  caption: string;
  videoUrl: string;
};

/** Streaming API video id → the title it plays in (episode 0 for films). */
export type VideoIndex = Record<string, { showId: string; episode: number }>;
