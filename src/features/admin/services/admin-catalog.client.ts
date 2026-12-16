import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import {
  episodeDocSchema,
  shortDocSchema,
  showDocSchema,
  type EpisodeDoc,
  type ShortDoc,
  type ShowDoc,
  type VideoDoc,
} from "@/features/catalog/schemas/catalog.schema";
import { getFirebase } from "@/lib/firebase";

// Admin-only reads and writes. Firestore rules allow them only for uids listed in admin/{uid}.

const MAX_ID_LENGTH = 80;
const SECONDS_PER_MINUTE = 60;
/** Firestore allows 500 writes per batch; stay safely below. */
const BATCH_LIMIT = 450;

export type AdminShow = { id: string; doc: ShowDoc };
export type AdminEpisode = { id: string; doc: EpisodeDoc };
export type AdminShort = { id: string; doc: ShortDoc };

/** Where an uploaded video belongs. */
export type VideoTarget =
  | { kind: "film"; showId: string }
  | { kind: "episode"; showId: string; number: number }
  | { kind: "short"; shortId: string };

function db() {
  const firebase = getFirebase();
  if (!firebase) throw new Error("Firebase not configured");
  return firebase.db;
}

function targetRef(target: VideoTarget) {
  if (target.kind === "film") return doc(db(), "shows", target.showId);
  if (target.kind === "short") return doc(db(), "shorts", target.shortId);
  return doc(db(), "shows", target.showId, "episodes", String(target.number));
}

/** A URL-safe id from a title, e.g. "The Glass Crown!" → "the-glass-crown". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_ID_LENGTH);
}

/** Live check of whether this account may use the admin. */
export function subscribeToIsAdmin(
  uid: string,
  onChange: (isAdmin: boolean) => void,
  onError: () => void,
): () => void {
  return onSnapshot(doc(db(), "admin", uid), (snapshot) => onChange(snapshot.exists()), onError);
}

function parseAll<T>(
  docs: { id: string; data: () => unknown }[],
  parse: (data: unknown) => { success: true; data: T } | { success: false },
): { id: string; doc: T }[] {
  return docs.flatMap((item) => {
    const parsed = parse(item.data());
    return parsed.success ? [{ id: item.id, doc: parsed.data }] : [];
  });
}

export function subscribeToAdminShows(
  onChange: (shows: AdminShow[]) => void,
  onError: () => void,
): () => void {
  return onSnapshot(
    collection(db(), "shows"),
    (snapshot) =>
      onChange(
        parseAll(snapshot.docs, (data) => showDocSchema.safeParse(data)).toSorted((a, b) =>
          a.doc.title.localeCompare(b.doc.title),
        ),
      ),
    onError,
  );
}

/** Live title, or null when it doesn't exist (or isn't valid). */
export function subscribeToAdminShow(
  id: string,
  onChange: (show: ShowDoc | null) => void,
  onError: () => void,
): () => void {
  return onSnapshot(
    doc(db(), "shows", id),
    (snapshot) => {
      const parsed = showDocSchema.safeParse(snapshot.data());
      onChange(snapshot.exists() && parsed.success ? parsed.data : null);
    },
    onError,
  );
}

export function subscribeToAdminEpisodes(
  showId: string,
  onChange: (episodes: AdminEpisode[]) => void,
  onError: () => void,
): () => void {
  return onSnapshot(
    collection(db(), "shows", showId, "episodes"),
    (snapshot) =>
      onChange(
        parseAll(snapshot.docs, (data) => episodeDocSchema.safeParse(data)).toSorted(
          (a, b) => a.doc.number - b.doc.number,
        ),
      ),
    onError,
  );
}

export function subscribeToAdminShorts(
  onChange: (shorts: AdminShort[]) => void,
  onError: () => void,
): () => void {
  return onSnapshot(
    collection(db(), "shorts"),
    (snapshot) =>
      onChange(
        parseAll(snapshot.docs, (data) => shortDocSchema.safeParse(data)).toSorted(
          (a, b) => a.doc.order - b.doc.order,
        ),
      ),
    onError,
  );
}

/** Every key the rules expect, with null for anything unset. */
function showFields(show: ShowDoc) {
  return {
    ...show,
    backdropUrl: show.backdropUrl ?? null,
    highlight: show.highlight ?? null,
    featuredLabel: show.featuredLabel ?? null,
    featuredOrder: show.featuredOrder ?? null,
    topRank: show.topRank ?? null,
    runtimeMinutes: show.runtimeMinutes ?? null,
    video: show.video ?? null,
    mediaCredit: show.mediaCredit ?? null,
    updatedAt: serverTimestamp(),
  };
}

/** Creates a title; fails if the id is already taken. */
export async function createShow(id: string, show: ShowDoc): Promise<void> {
  const ref = doc(db(), "shows", id);
  if ((await getDoc(ref)).exists()) throw new Error("id-taken");
  await setDoc(ref, showFields(show));
}

export async function saveShow(id: string, show: ShowDoc): Promise<void> {
  await setDoc(doc(db(), "shows", id), showFields(show));
}

export async function saveEpisode(showId: string, episode: EpisodeDoc): Promise<void> {
  await setDoc(doc(db(), "shows", showId, "episodes", String(episode.number)), {
    ...episode,
    updatedAt: serverTimestamp(),
  });
}

export async function saveShort(id: string, short: ShortDoc): Promise<void> {
  await setDoc(doc(db(), "shorts", id), { ...short, updatedAt: serverTimestamp() });
}

/**
 * Attaches a video (or updates its status). A new upload unpublishes the item until the
 * video is ready, because the rules only allow ready videos to be published.
 */
export async function setVideo(
  target: VideoTarget,
  video: VideoDoc,
  extra: { durationSeconds?: number } = {},
): Promise<void> {
  const fields: Record<string, unknown> = { video, updatedAt: serverTimestamp() };
  if (video.status !== "ready") fields.published = false;
  if (target.kind === "episode" && extra.durationSeconds !== undefined) {
    fields.durationSeconds = extra.durationSeconds;
  }
  if (target.kind === "film" && extra.durationSeconds !== undefined) {
    fields.runtimeMinutes = Math.max(1, Math.ceil(extra.durationSeconds / SECONDS_PER_MINUTE));
  }
  await updateDoc(targetRef(target), fields);
}

export async function setPublished(target: VideoTarget, published: boolean): Promise<void> {
  await updateDoc(targetRef(target), { published, updatedAt: serverTimestamp() });
}

/** Publishes or hides a title. */
export async function setShowPublished(id: string, published: boolean): Promise<void> {
  await updateDoc(doc(db(), "shows", id), { published, updatedAt: serverTimestamp() });
}

/** The next free episode number of a title (numbers count across seasons). */
export async function nextEpisodeNumber(showId: string): Promise<number> {
  const snapshot = await getDocs(collection(db(), "shows", showId, "episodes"));
  const numbers = snapshot.docs.map((item) => Number(item.id)).filter(Number.isInteger);
  return Math.max(0, ...numbers) + 1;
}

/** The order for a new Short: after every existing one. */
export async function nextShortOrder(): Promise<number> {
  return (await getDocs(collection(db(), "shorts"))).size + 1;
}

/** Recounts a title's published episodes. */
export async function refreshEpisodeCount(showId: string): Promise<void> {
  const published = await getDocs(
    query(collection(db(), "shows", showId, "episodes"), where("published", "==", true)),
  );
  await setEpisodeCount(showId, published.size);
}

/** A free id for a new title or Short, from its name ("bear-crawl", then "bear-crawl-2"…). */
export async function uniqueId(collectionName: "shows" | "shorts", name: string): Promise<string> {
  const base = slugify(name) || "video";
  for (let attempt = 1; ; attempt++) {
    const id = attempt === 1 ? base : `${base.slice(0, MAX_ID_LENGTH - 4)}-${attempt}`;
    if (!(await getDoc(doc(db(), collectionName, id))).exists()) return id;
  }
}

/** Keeps the title's episode count in step with its published episodes. */
export async function setEpisodeCount(showId: string, episodeCount: number): Promise<void> {
  await updateDoc(doc(db(), "shows", showId), { episodeCount, updatedAt: serverTimestamp() });
}

export async function deleteEpisode(showId: string, number: number): Promise<void> {
  await deleteDoc(doc(db(), "shows", showId, "episodes", String(number)));
}

export async function deleteShort(id: string): Promise<void> {
  await deleteDoc(doc(db(), "shorts", id));
}

/** Deletes a title and its episodes. Video and image files stay in storage. */
export async function deleteShow(id: string): Promise<void> {
  const episodes = await getDocs(collection(db(), "shows", id, "episodes"));
  const refs = [...episodes.docs.map((item) => item.ref), doc(db(), "shows", id)];
  for (let start = 0; start < refs.length; start += BATCH_LIMIT) {
    const batch = writeBatch(db());
    for (const ref of refs.slice(start, start + BATCH_LIMIT)) batch.delete(ref);
    await batch.commit();
  }
}
