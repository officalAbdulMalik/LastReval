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

export type Landscape = "city" | "hills" | "house" | "tower" | "trees";

export type ScenePalette = {
  light: string;
  mid: string;
  deep: string;
};

/** Vector artwork: a hand-drawn scene, or a palette-tinted landscape silhouette. */
export type ShowArt =
  | { scene: "lantern-keeper" | "neon-rain" | "glass-crown" | "orbit" }
  | { scene: "landscape"; landscape: Landscape; palette: ScenePalette };

export type AgeRating = "All" | "7+" | "13+" | "16+" | "18+";

export type Highlight = "New" | "New episodes";

type ShowBase = {
  id: string;
  title: string;
  genre: Genre;
  creator: { name: string; initials: string };
  year: number;
  ageRating: AgeRating;
  /** Average viewer rating out of 5. */
  rating: number;
  viewCount: number;
  highlight?: Highlight;
  art: ShowArt;
};

/** A title is either a series with episodes or a single film with a runtime. */
export type Show = ShowBase &
  ({ format: "series"; episodeCount: number } | { format: "film"; runtime: string });

export type Episode = {
  number: number;
  title: string;
  duration: string;
};

export type Review = {
  author: string;
  rating: number;
  text: string;
};

export type SpotlightShow = {
  show: Show;
  synopsis: string;
  episodes: Episode[];
  reviews: Review[];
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
