export type Genre =
  | "Drama"
  | "Horror"
  | "Fantasy"
  | "Romance"
  | "Mystery"
  | "Action"
  | "Sci-Fi"
  | "Comedy"
  | "Kids"
  | "Slice of Life";

export type ShowArt = {
  /** Path under /public. Shows without an image fall back to `gradient`. */
  image?: string;
  /** CSS background used behind or instead of the image. */
  gradient: string;
};

export type Show = {
  id: string;
  title: string;
  genre: Genre;
  creator: { name: string; initials: string };
  episodeCount: number;
  freeEpisodes: number;
  views: string;
  art: ShowArt;
};

export type FeaturedShow = {
  show: Show;
  label: string;
  synopsis: string;
};

export type RankedShow = {
  rank: number;
  show: Show;
};

export type ContinueWatchingItem = {
  show: Show;
  episode: number;
  timeLeft: string;
  progress: number;
};
