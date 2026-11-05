import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from "firebase/firestore";

import type { ProgressEntry } from "@/features/library/types";
import { getFirebase } from "@/lib/firebase";

const CONTINUE_WATCHING_LIMIT = 12;

function db() {
  const firebase = getFirebase();
  if (!firebase) throw new Error("Firebase not configured");
  return firebase.db;
}

/** Live set of saved show ids. Returns an unsubscribe function. */
export function subscribeToMyList(
  uid: string,
  onChange: (showIds: string[]) => void,
  onError: () => void,
): () => void {
  const ref = query(collection(db(), "users", uid, "myList"), orderBy("addedAt", "desc"));
  return onSnapshot(ref, (snapshot) => onChange(snapshot.docs.map((item) => item.id)), onError);
}

export async function addToMyList(uid: string, showId: string): Promise<void> {
  await setDoc(doc(db(), "users", uid, "myList", showId), { addedAt: serverTimestamp() });
}

export async function removeFromMyList(uid: string, showId: string): Promise<void> {
  await deleteDoc(doc(db(), "users", uid, "myList", showId));
}

/** Live list of the most recently watched titles, newest first. */
export function subscribeToProgress(
  uid: string,
  onChange: (entries: ProgressEntry[]) => void,
  onError: () => void,
): () => void {
  const ref = query(
    collection(db(), "users", uid, "progress"),
    orderBy("updatedAt", "desc"),
    limit(CONTINUE_WATCHING_LIMIT),
  );
  return onSnapshot(
    ref,
    (snapshot) =>
      onChange(
        snapshot.docs.map((item) => {
          const data = item.data();
          return {
            showId: item.id,
            episode: Number(data.episode ?? 0),
            positionSeconds: Number(data.position ?? 0),
            durationSeconds: Number(data.duration ?? 0),
            updatedAt: (data.updatedAt as Timestamp | null)?.toDate() ?? new Date(),
          };
        }),
      ),
    onError,
  );
}

export async function saveProgress(
  uid: string,
  showId: string,
  progress: { episode: number; positionSeconds: number; durationSeconds: number },
): Promise<void> {
  await setDoc(doc(db(), "users", uid, "progress", showId), {
    episode: Math.trunc(progress.episode),
    position: Math.max(0, progress.positionSeconds),
    duration: Math.max(1, progress.durationSeconds),
    updatedAt: serverTimestamp(),
  });
}
