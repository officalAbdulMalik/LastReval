import "server-only";

import type {
  ContinueWatchingItem,
  FeaturedShow,
  Genre,
  RankedShow,
  Show,
} from "@/features/catalog/types";

// Sample catalog from the design, served until a database is connected.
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

const SHOWS = {
  lanternKeeper: {
    id: "the-lantern-keeper",
    title: "The Lantern Keeper",
    genre: "Fantasy",
    creator: { name: "Mira Okafor", initials: "MO" },
    episodeCount: 12,
    freeEpisodes: 3,
    views: "210K",
    art: {
      image: "/images/lantern-keeper.png",
      gradient:
        "radial-gradient(circle at 60% 30%, #FFE7A8 0, #E39A4B 10%, #5A2F3E 32%, #121A2E 62%)",
    },
  },
  staticOnChannel9: {
    id: "static-on-channel-9",
    title: "Static on Channel 9",
    genre: "Horror",
    creator: { name: "Hollow Tapes", initials: "HT" },
    episodeCount: 8,
    freeEpisodes: 0,
    views: "88K",
    art: {
      gradient:
        "radial-gradient(circle at 30% 28%, #FF6A6A 0, #A3122A 14%, #3A0812 40%, #0A0204 70%)",
    },
  },
  glassCrown: {
    id: "glass-crown",
    title: "Glass Crown",
    genre: "Drama",
    creator: { name: "Rana Films", initials: "RF" },
    episodeCount: 10,
    freeEpisodes: 2,
    views: "154K",
    art: {
      image: "/images/glass-crown.png",
      gradient:
        "radial-gradient(circle at 50% 22%, #FFD1E6 0, #D45A9A 14%, #4A1640 40%, #120612 72%)",
    },
  },
  neonRain: {
    id: "neon-rain",
    title: "Neon Rain",
    genre: "Mystery",
    creator: { name: "Grey Lantern", initials: "GL" },
    episodeCount: 6,
    freeEpisodes: 0,
    views: "97K",
    art: {
      image: "/images/neon-rain.png",
      gradient:
        "radial-gradient(circle at 70% 30%, #7CF7FF 0, #1A9BC0 14%, #0B3A55 40%, #050C14 72%)",
    },
  },
  orbitOfSmallLies: {
    id: "orbit-of-small-lies",
    title: "Orbit of Small Lies",
    genre: "Sci-Fi",
    creator: { name: "Mr. Velvet", initials: "MV" },
    episodeCount: 14,
    freeEpisodes: 1,
    views: "132K",
    art: {
      image: "/images/orbit-of-small-lies.png",
      gradient:
        "radial-gradient(circle at 40% 26%, #CFC4FF 0, #7B61FF 14%, #2A1B6E 40%, #07061A 72%)",
    },
  },
  grandmasLastRecipe: {
    id: "grandmas-last-recipe",
    title: "Grandma’s Last Recipe",
    genre: "Slice of Life",
    creator: { name: "Rana Films", initials: "RF" },
    episodeCount: 5,
    freeEpisodes: 0,
    views: "61K",
    art: {
      gradient:
        "radial-gradient(circle at 55% 30%, #FFF0C2 0, #F2B04A 14%, #6B3A16 42%, #160C05 74%)",
    },
  },
  room1313: {
    id: "room-1313",
    title: "Room 1313",
    genre: "Horror",
    creator: { name: "Night Shift", initials: "NS" },
    episodeCount: 9,
    freeEpisodes: 3,
    views: "41K",
    art: {
      image: "/images/room-1313.png",
      gradient:
        "radial-gradient(circle at 50% 22%, #F2EEDC 0, #9C9A8C 8%, #2E2B30 30%, #08080A 64%)",
    },
  },
  dontOpenForHer: {
    id: "dont-open-for-her",
    title: "Don’t Open for Her",
    genre: "Horror",
    creator: { name: "Hollow Tapes", initials: "HT" },
    episodeCount: 7,
    freeEpisodes: 0,
    views: "28K",
    art: {
      gradient:
        "radial-gradient(circle at 70% 30%, #FF5A3C 0, #8A1B10 16%, #250806 42%, #060203 72%)",
    },
  },
  lullabyWard: {
    id: "lullaby-ward",
    title: "Lullaby Ward",
    genre: "Horror",
    creator: { name: "Mr. Velvet", initials: "MV" },
    episodeCount: 10,
    freeEpisodes: 2,
    views: "96K",
    art: {
      gradient:
        "radial-gradient(circle at 35% 25%, #E6C8FF 0, #7A3FA8 14%, #26102F 42%, #07030A 72%)",
    },
  },
  chapelFootprints: {
    id: "chapel-footprints",
    title: "Chapel Footprints",
    genre: "Horror",
    creator: { name: "Grey Lantern", initials: "GL" },
    episodeCount: 6,
    freeEpisodes: 0,
    views: "17K",
    art: {
      gradient:
        "radial-gradient(circle at 60% 30%, #FFE29A 0, #A8752A 12%, #2E200C 40%, #070502 72%)",
    },
  },
  reflectionDelayed: {
    id: "reflection-delayed",
    title: "Reflection, Delayed",
    genre: "Horror",
    creator: { name: "Night Shift", initials: "NS" },
    episodeCount: 8,
    freeEpisodes: 1,
    views: "63K",
    art: {
      gradient:
        "radial-gradient(circle at 45% 24%, #B8FFF0 0, #2FA58C 12%, #0B3A33 40%, #020908 72%)",
    },
  },
  lastBusToHollowCreek: {
    id: "last-bus-to-hollow-creek",
    title: "Last Bus to Hollow Creek",
    genre: "Horror",
    creator: { name: "Rana Films", initials: "RF" },
    episodeCount: 6,
    freeEpisodes: 0,
    views: "22K",
    art: {
      gradient:
        "radial-gradient(circle at 30% 30%, #FFB08A 0, #C2482A 14%, #3A120A 42%, #0A0402 72%)",
    },
  },
} as const satisfies Record<string, Show>;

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

export async function getFeaturedShow(): Promise<FeaturedShow> {
  return {
    show: SHOWS.lanternKeeper,
    label: "No. 1 this week",
    synopsis:
      "A girl who tends the last lighthouse finds that every lamp she lights wakes a memory the sea stole. Tonight, one of them is hers.",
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

export async function getShowsByGenre(genre: Genre): Promise<Show[]> {
  return Object.values(SHOWS).filter((show) => show.genre === genre);
}
