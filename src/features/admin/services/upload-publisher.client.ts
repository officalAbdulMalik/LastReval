import {
  createShow,
  nextEpisodeNumber,
  nextShortOrder,
  refreshEpisodeCount,
  saveEpisode,
  saveShort,
  setPublished,
  setVideo,
  uniqueId,
  type VideoTarget,
} from "@/features/admin/services/admin-catalog.client";
import {
  HAND_DRAWN_SCENES,
  type ShowDoc,
  type VideoDoc,
} from "@/features/catalog/schemas/catalog.schema";
import type { AgeRating, Genre } from "@/features/catalog/types";
import type { UploadedIds } from "@/features/streaming/hooks/use-stream-upload";
import { streamSourceFor } from "@/features/streaming/source";

// Turns an upload from Admin → Videos into a site entry, so it reaches the home page without
// building the title by hand: a draft as soon as the file is stored (it survives the page
// closing), published once processing finishes.

/** Where an upload lands on the site. */
export type SiteDestination =
  | { kind: "film"; genre: Genre; ageRating: AgeRating }
  | { kind: "episode"; showId: string; season: number }
  | { kind: "short"; showId: string };

export type UploadDetails = { title: string; description: string };

const CREATOR = { name: "LastReveal Originals", initials: "LO" } as const;
/** Longest title and caption the catalogue accepts. */
const MAX_TITLE = 120;
const MAX_CAPTION = 200;

function videoDoc(ids: UploadedIds, status: VideoDoc["status"]): VideoDoc {
  return {
    provider: "stream",
    status,
    url: streamSourceFor(ids.videoId),
    // The streaming API's posters are signed and expire, so none is stored.
    thumbnailUrl: null,
    videoId: ids.videoId,
    uploadId: ids.uploadId,
    credit: null,
  };
}

/** Picks drawn artwork from the title, so the same name always gets the same scene. */
function artFor(title: string): ShowDoc["art"] {
  const hash = [...title].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return { scene: HAND_DRAWN_SCENES[hash % HAND_DRAWN_SCENES.length] };
}

/** Creates the unpublished site entry for a stored upload and returns where it lives. */
export async function createDraft(
  destination: SiteDestination,
  details: UploadDetails,
  ids: UploadedIds,
): Promise<VideoTarget> {
  const video = videoDoc(ids, "processing");
  const title = details.title.slice(0, MAX_TITLE);

  if (destination.kind === "film") {
    const showId = await uniqueId("shows", title);
    const show: ShowDoc = {
      title,
      synopsis: details.description,
      format: "film",
      genre: destination.genre,
      ageRating: destination.ageRating,
      year: new Date().getFullYear(),
      rating: 0,
      viewCount: 0,
      creator: CREATOR,
      art: artFor(title),
      highlight: "New",
      spotlight: false,
      published: false,
      episodeCount: 0,
      runtimeMinutes: 1,
      video,
    };
    await createShow(showId, show);
    return { kind: "film", showId };
  }

  if (destination.kind === "episode") {
    const number = await nextEpisodeNumber(destination.showId);
    await saveEpisode(destination.showId, {
      season: destination.season,
      number,
      title,
      synopsis: details.description,
      durationSeconds: 0,
      video,
      published: false,
    });
    return { kind: "episode", showId: destination.showId, number };
  }

  const shortId = await uniqueId("shorts", details.title);
  await saveShort(shortId, {
    showId: destination.showId,
    caption: details.title.slice(0, MAX_CAPTION),
    order: await nextShortOrder(),
    video,
    published: false,
  });
  return { kind: "short", shortId };
}

/** Marks the entry's video ready (with its real length) and puts it on the site. */
export async function publishReady(
  target: VideoTarget,
  ids: UploadedIds,
  durationSeconds: number | undefined,
): Promise<void> {
  await setVideo(target, videoDoc(ids, "ready"), { durationSeconds });
  await setPublished(target, true);
  if (target.kind === "episode") await refreshEpisodeCount(target.showId);
}

/** Records that processing failed, so the entry shows it in the admin. */
export async function markFailed(target: VideoTarget, ids: UploadedIds): Promise<void> {
  await setVideo(target, videoDoc(ids, "failed"));
}
