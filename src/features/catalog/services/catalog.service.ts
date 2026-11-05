import "server-only";

import { EPISODE_TITLE_POOL, SHOWS, VIDEO_SOURCES } from "@/features/catalog/services/catalog.data";
import type {
  Episode,
  FeaturedShow,
  Genre,
  RankedShow,
  Short,
  Show,
  SpotlightShow,
  VideoSource,
} from "@/features/catalog/types";

// The catalogue ships with the app (fast, prerendered). Per-user data lives in Firestore.
// To move the catalogue to a CMS later, only these function bodies change.

const ALL_SHOWS: readonly Show[] = Object.values(SHOWS);

const BROWSE_GENRES: readonly Genre[] = [
  "Drama",
  "Horror",
  "Fantasy",
  "Romance",
  "Mystery",
  "Action",
  "Sci-Fi",
  "Comedy",
  "Kids",
];

const TOP_TEN_ORDER: readonly Show[] = [
  SHOWS.lanternKeeper,
  SHOWS.staticOnChannel9,
  SHOWS.glassCrown,
  SHOWS.neonRain,
  SHOWS.orbitOfSmallLies,
  SHOWS.grandmasLastRecipe,
];

/** Picks a sample video deterministically so each title/episode always plays the same file. */
function videoFor(seed: number): VideoSource {
  return VIDEO_SOURCES[seed % VIDEO_SOURCES.length] ?? VIDEO_SOURCES[0];
}

const byViews = (a: Show, b: Show) => b.viewCount - a.viewCount;

export async function getBrowseGenres(): Promise<readonly Genre[]> {
  return BROWSE_GENRES;
}

export async function getAllShows(): Promise<Show[]> {
  return [...ALL_SHOWS];
}

export async function getShowById(id: string): Promise<Show | undefined> {
  return ALL_SHOWS.find((show) => show.id === id);
}

export async function getShowsByFormat(format: Show["format"]): Promise<Show[]> {
  return ALL_SHOWS.filter((show) => show.format === format).toSorted(byViews);
}

/** Episodes of a series (empty for films), each with the video it plays. */
export async function getEpisodes(show: Show): Promise<Episode[]> {
  if (show.format !== "series") return [];

  return Array.from({ length: show.episodeCount }, (_, index) => {
    const video = videoFor(index + show.id.length);
    return {
      number: index + 1,
      title: show.episodeTitles?.[index] ?? EPISODE_TITLE_POOL[index % EPISODE_TITLE_POOL.length],
      durationSeconds: video.durationSeconds,
      videoUrl: video.url,
    };
  });
}

/** Same-genre titles first, then the most-watched others. */
export async function getRelatedShows(show: Show, limit = 6): Promise<Show[]> {
  const others = ALL_SHOWS.filter((candidate) => candidate.id !== show.id);
  const sameGenre = others.filter((candidate) => candidate.genre === show.genre);
  const rest = others.filter((candidate) => candidate.genre !== show.genre).toSorted(byViews);

  return [...sameGenre, ...rest].slice(0, limit);
}

export type WatchData = {
  show: Show;
  episodes: Episode[];
  /** The episode being played; undefined for films. */
  episode?: Episode;
  /** The file to play. */
  video: VideoSource;
  related: Show[];
};

/** Everything the watch page needs, or undefined if the title or episode doesn't exist. */
export async function getWatchData(id: string, episodeNumber = 1): Promise<WatchData | undefined> {
  const show = await getShowById(id);
  if (!show) return undefined;

  const [episodes, related] = await Promise.all([getEpisodes(show), getRelatedShows(show)]);
  if (show.format === "film") {
    return { show, episodes, related, video: videoFor(show.id.length) };
  }

  const episode = episodes.find((item) => item.number === episodeNumber);
  if (!episode) return undefined;

  const video = VIDEO_SOURCES.find((source) => source.url === episode.videoUrl) ?? videoFor(0);
  return { show, episodes, episode, video, related };
}

export async function searchShows(query: string): Promise<Show[]> {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];

  return ALL_SHOWS.filter((show) =>
    [show.title, show.genre, show.creator.name].some((field) =>
      field.toLowerCase().includes(needle),
    ),
  ).toSorted(byViews);
}

/** Shows that rotate through the home page hero. */
export async function getFeaturedShows(): Promise<FeaturedShow[]> {
  return [
    { show: SHOWS.lanternKeeper, label: "No. 1 this week" },
    { show: SHOWS.neonRain, label: "New episode Friday" },
    { show: SHOWS.orbitOfSmallLies, label: "Trending in Sci-Fi" },
    { show: SHOWS.glassCrown, label: "Staff pick" },
  ];
}

/** The large feature banner further down the home page. */
export async function getSpotlight(): Promise<SpotlightShow> {
  const show = SHOWS.room1313;
  const episodes = await getEpisodes(show);

  return { show, episodes: episodes.slice(0, 3) };
}

export async function getTopTen(): Promise<RankedShow[]> {
  return TOP_TEN_ORDER.map((show, index) => ({ rank: index + 1, show }));
}

const SHORTS: readonly Omit<Short, "videoUrl">[] = [
  {
    id: "lantern-beam",
    show: SHOWS.lanternKeeper,
    caption: "She lit the lamp… and the sea gave something back 🌊",
  },
  {
    id: "neon-signal",
    show: SHOWS.neonRain,
    caption: "Only she can see the signal. Can you?",
  },
  {
    id: "room-knock",
    show: SHOWS.room1313,
    caption: "Never open 1313. Never.",
  },
  {
    id: "glass-crown-truth",
    show: SHOWS.glassCrown,
    caption: "One look through the crown. One truth. Choose wisely.",
  },
  {
    id: "orbit-note",
    show: SHOWS.orbitOfSmallLies,
    caption: "Who wrote this note? It’s my handwriting…",
  },
  {
    id: "pickle-sail",
    show: SHOWS.captainPickle,
    caption: "Full speed ahead across the pond! 🥒⛵",
  },
];

export async function getShorts(): Promise<Short[]> {
  return SHORTS.map((short, index) => ({ ...short, videoUrl: videoFor(index).url }));
}

/** Attribution lines required by the open-licence sample media. */
export async function getMediaCredits(): Promise<string[]> {
  return VIDEO_SOURCES.map((source) => source.credit);
}
