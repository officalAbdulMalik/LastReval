import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { collection, getDocs, query, where } from "firebase/firestore/lite";

import {
  episodeDocSchema,
  GENRES,
  showDocSchema,
  shortDocSchema,
  type ShowDoc,
} from "@/features/catalog/schemas/catalog.schema";
import type {
  Episode,
  FeaturedShow,
  Genre,
  RankedShow,
  Short,
  Show,
  SpotlightShow,
  VideoIndex,
  VideoSource,
} from "@/features/catalog/types";
import { streamVideoIdOf } from "@/features/streaming/source";
import { getServerFirestore } from "@/lib/firestore-server";

// The catalogue is published from the admin into Firestore; videos stream from the streaming API.
// Reads are cached briefly, so a newly published title appears on the site within about a minute.

const CATALOG_TAG = "catalog";
const SECONDS_PER_MINUTE = 60;
const SPOTLIGHT_EPISODES = 3;
const RELATED_LIMIT = 6;

const BROWSE_GENRES: readonly Genre[] = GENRES.filter((genre) => genre !== "Slice of Life");

const byViews = (a: Show, b: Show) => b.viewCount - a.viewCount;

type CatalogEntry = { show: Show; doc: ShowDoc };

function toShow(id: string, doc: ShowDoc): Show {
  const base = {
    id,
    title: doc.title,
    synopsis: doc.synopsis,
    genre: doc.genre,
    creator: doc.creator,
    year: doc.year,
    ageRating: doc.ageRating,
    rating: doc.rating,
    viewCount: doc.viewCount,
    highlight: doc.highlight ?? undefined,
    art: doc.art,
    backdropUrl: doc.backdropUrl ?? undefined,
  };
  return doc.format === "series"
    ? { ...base, format: "series", episodeCount: doc.episodeCount }
    : { ...base, format: "film", runtimeMinutes: doc.runtimeMinutes ?? 0 };
}

/** Every published title with its raw document. Invalid documents are skipped and logged. */
async function loadCatalog(): Promise<CatalogEntry[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  const db = getServerFirestore();
  if (!db) return [];

  const snapshot = await getDocs(query(collection(db, "shows"), where("published", "==", true)));
  return snapshot.docs.flatMap((item) => {
    const parsed = showDocSchema.safeParse(item.data());
    if (!parsed.success) {
      console.error(`Skipping invalid show document "${item.id}"`, parsed.error.issues);
      return [];
    }
    return [{ show: toShow(item.id, parsed.data), doc: parsed.data }];
  });
}

async function loadEpisodes(showId: string): Promise<Episode[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  const db = getServerFirestore();
  if (!db) return [];

  const snapshot = await getDocs(
    query(collection(db, "shows", showId, "episodes"), where("published", "==", true)),
  );
  return snapshot.docs
    .flatMap((item) => {
      const parsed = episodeDocSchema.safeParse(item.data());
      const video = parsed.success ? parsed.data.video : null;
      if (!parsed.success || !video) {
        console.error(`Skipping invalid episode "${showId}/${item.id}"`);
        return [];
      }
      return [
        {
          season: parsed.data.season,
          number: parsed.data.number,
          title: parsed.data.title,
          durationSeconds: parsed.data.durationSeconds,
          videoUrl: video.url,
          thumbnailUrl: video.thumbnailUrl ?? undefined,
          credit: video.credit ?? undefined,
        },
      ];
    })
    .toSorted((a, b) => a.number - b.number);
}

export async function getBrowseGenres(): Promise<readonly Genre[]> {
  return BROWSE_GENRES;
}

export async function getAllShows(): Promise<Show[]> {
  return (await loadCatalog()).map((entry) => entry.show);
}

export async function getShowById(id: string): Promise<Show | undefined> {
  return (await getAllShows()).find((show) => show.id === id);
}

export async function getShowsByFormat(format: Show["format"]): Promise<Show[]> {
  return (await getAllShows()).filter((show) => show.format === format).toSorted(byViews);
}

/** Published episodes of a series in order (empty for films). */
export async function getEpisodes(show: Show): Promise<Episode[]> {
  return show.format === "series" ? loadEpisodes(show.id) : [];
}

/** Same-genre titles first, then the most-watched others. */
export async function getRelatedShows(show: Show, limit = RELATED_LIMIT): Promise<Show[]> {
  const others = (await getAllShows()).filter((candidate) => candidate.id !== show.id);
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

/** Everything the watch page needs, or undefined if the title, episode or video doesn't exist. */
export async function getWatchData(id: string, episodeNumber = 1): Promise<WatchData | undefined> {
  const entry = (await loadCatalog()).find((item) => item.show.id === id);
  if (!entry) return undefined;

  const { show, doc } = entry;
  const [episodes, related] = await Promise.all([getEpisodes(show), getRelatedShows(show)]);

  if (show.format === "film") {
    if (!doc.video) return undefined;
    const video = {
      url: doc.video.url,
      durationSeconds: show.runtimeMinutes * SECONDS_PER_MINUTE,
      credit: doc.video.credit ?? undefined,
    };
    return { show, episodes, related, video };
  }

  const episode = episodes.find((item) => item.number === episodeNumber);
  if (!episode) return undefined;

  const video = {
    url: episode.videoUrl,
    durationSeconds: episode.durationSeconds,
    credit: episode.credit,
  };
  return { show, episodes, episode, video, related };
}

export async function searchShows(query: string): Promise<Show[]> {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];

  return (await getAllShows())
    .filter((show) =>
      [show.title, show.genre, show.creator.name].some((field) =>
        field.toLowerCase().includes(needle),
      ),
    )
    .toSorted(byViews);
}

/** Shows that rotate through the home page hero, in the order set in the admin. */
export async function getFeaturedShows(): Promise<FeaturedShow[]> {
  return (await loadCatalog())
    .flatMap(({ show, doc }) =>
      doc.featuredLabel ? [{ show, label: doc.featuredLabel, order: doc.featuredOrder ?? 0 }] : [],
    )
    .toSorted((a, b) => a.order - b.order)
    .map(({ show, label }) => ({ show, label }));
}

/** The large feature banner further down the home page, if one is chosen in the admin. */
export async function getSpotlight(): Promise<SpotlightShow | undefined> {
  const entry = (await loadCatalog()).find(({ doc }) => doc.spotlight);
  if (!entry) return undefined;

  const episodes = await getEpisodes(entry.show);
  return { show: entry.show, episodes: episodes.slice(0, SPOTLIGHT_EPISODES) };
}

export async function getTopTen(): Promise<RankedShow[]> {
  return (await loadCatalog())
    .flatMap(({ show, doc }) => (doc.topRank ? [{ rank: doc.topRank, show }] : []))
    .toSorted((a, b) => a.rank - b.rank);
}

export async function getShorts(): Promise<Short[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  const db = getServerFirestore();
  if (!db) return [];

  const [snapshot, shows] = await Promise.all([
    getDocs(query(collection(db, "shorts"), where("published", "==", true))),
    getAllShows(),
  ]);
  return snapshot.docs
    .flatMap((item) => {
      const parsed = shortDocSchema.safeParse(item.data());
      const show = parsed.success ? shows.find((s) => s.id === parsed.data.showId) : undefined;
      if (!parsed.success || !parsed.data.video || !show) return [];
      const short: Short = {
        id: item.id,
        show,
        caption: parsed.data.caption,
        videoUrl: parsed.data.video.url,
      };
      return [{ short, order: parsed.data.order }];
    })
    .toSorted((a, b) => a.order - b.order)
    .map((entry) => entry.short);
}

/** Attribution lines required by the licences of the media in the catalogue. */
export async function getMediaCredits(): Promise<string[]> {
  const credits = (await loadCatalog()).flatMap(({ doc }) => [
    doc.mediaCredit ?? undefined,
    doc.video?.credit ?? undefined,
  ]);
  return [...new Set(credits.filter((credit): credit is string => Boolean(credit)))];
}

/**
 * Which title (and episode) each streaming API video belongs to, so viewer-specific lists from
 * the API (e.g. Continue watching) can link back to the catalogue.
 */
export async function getVideoIndex(): Promise<VideoIndex> {
  const catalog = await loadCatalog();
  const index: VideoIndex = {};
  await Promise.all(
    catalog.map(async ({ show, doc }) => {
      if (show.format === "film") {
        const videoId = doc.video ? streamVideoIdOf(doc.video.url) : null;
        if (videoId) index[videoId] = { showId: show.id, episode: 0 };
        return;
      }
      for (const episode of await getEpisodes(show)) {
        const videoId = streamVideoIdOf(episode.videoUrl);
        if (videoId) index[videoId] = { showId: show.id, episode: episode.number };
      }
    }),
  );
  return index;
}
