import "server-only";

import { SHOWS } from "@/features/catalog/services/catalog.data";
import type {
  ContinueWatchingItem,
  FeaturedShow,
  Genre,
  RankedShow,
  Show,
  SpotlightShow,
} from "@/features/catalog/types";

// Replace these functions' bodies with real queries; the page code stays the same.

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

export async function getBrowseGenres(): Promise<readonly Genre[]> {
  return BROWSE_GENRES;
}

export async function getAllShows(): Promise<Show[]> {
  return Object.values(SHOWS);
}

/** Shows that rotate through the home page hero. */
export async function getFeaturedShows(): Promise<FeaturedShow[]> {
  return [
    {
      show: SHOWS.lanternKeeper,
      label: "No. 1 this week",
      synopsis:
        "A girl who tends the last lighthouse finds that every lamp she lights wakes a memory the sea stole. Tonight, one of them is hers.",
    },
    {
      show: SHOWS.neonRain,
      label: "New episode Friday",
      synopsis:
        "It hasn’t stopped raining in eleven years. A detective with no past follows a signal only she can see, through a city that keeps rewriting itself.",
    },
    {
      show: SHOWS.orbitOfSmallLies,
      label: "Trending in Sci-Fi",
      synopsis:
        "Alone on a station circling a violet giant, an engineer starts finding notes in her own handwriting that she never wrote.",
    },
    {
      show: SHOWS.glassCrown,
      label: "Staff pick",
      synopsis:
        "Crowned at sixteen in a palace made of secrets, a young queen learns her crown can show her the truth — but only once.",
    },
  ];
}

/** The large feature banner further down the home page. */
export async function getSpotlight(): Promise<SpotlightShow> {
  return {
    show: SHOWS.room1313,
    synopsis:
      "A night porter at a crumbling seaside hotel is told never to open the door of Room 1313. Each night the light under it burns a little brighter — and someone inside knows his name.",
    episodes: [
      { number: 1, title: "Check-in After Midnight", duration: "4:12" },
      { number: 2, title: "The Thirteenth Floor", duration: "3:48" },
      { number: 3, title: "Do Not Disturb", duration: "4:35" },
    ],
    reviews: [
      {
        author: "Priya S.",
        rating: 5,
        text: "Three minutes in and I had every light in the house on.",
      },
      {
        author: "Tom K.",
        rating: 4,
        text: "The sound design alone is worth it. Episode 3’s ending!",
      },
    ],
  };
}

export async function getTopTen(): Promise<RankedShow[]> {
  return TOP_TEN_ORDER.map((show, index) => ({ rank: index + 1, show }));
}

export async function getContinueWatching(): Promise<ContinueWatchingItem[]> {
  return [
    { show: SHOWS.lanternKeeper, episode: 4, timeLeft: "2:14", progress: 64 },
    { show: SHOWS.orbitOfSmallLies, episode: 9, timeLeft: "0:48", progress: 88 },
    { show: SHOWS.glassCrown, episode: 2, timeLeft: "5:30", progress: 22 },
    { show: SHOWS.neonRain, episode: 1, timeLeft: "3:05", progress: 40 },
  ];
}
