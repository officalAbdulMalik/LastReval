import {
  addDoc,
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

import type { Comment } from "@/features/social/types";
import { getFirebase } from "@/lib/firebase";

const COMMENTS_PAGE = 50;

function db() {
  const firebase = getFirebase();
  if (!firebase) throw new Error("Firebase not configured");
  return firebase.db;
}

/** Newest comments on a title, kept live. Returns an unsubscribe function. */
export function subscribeToComments(
  showId: string,
  onChange: (comments: Comment[]) => void,
  onError: () => void,
): () => void {
  const ref = query(
    collection(db(), "shows", showId, "comments"),
    orderBy("createdAt", "desc"),
    limit(COMMENTS_PAGE),
  );
  return onSnapshot(
    ref,
    (snapshot) =>
      onChange(
        snapshot.docs.map((item) => {
          const data = item.data({ serverTimestamps: "estimate" });
          return {
            id: item.id,
            uid: String(data.uid),
            displayName: String(data.displayName),
            text: String(data.text),
            createdAt: (data.createdAt as Timestamp | null)?.toDate() ?? null,
          };
        }),
      ),
    onError,
  );
}

export async function addComment(
  showId: string,
  author: { uid: string; displayName: string },
  text: string,
): Promise<void> {
  await addDoc(collection(db(), "shows", showId, "comments"), {
    uid: author.uid,
    displayName: author.displayName.slice(0, 60),
    text,
    createdAt: serverTimestamp(),
  });
}

export async function deleteComment(showId: string, commentId: string): Promise<void> {
  await deleteDoc(doc(db(), "shows", showId, "comments", commentId));
}

/** Live like count for a short, plus whether `uid` has liked it. */
export function subscribeToLikes(
  shortId: string,
  uid: string | undefined,
  onChange: (state: { count: number; isLiked: boolean }) => void,
): () => void {
  return onSnapshot(
    collection(db(), "shorts", shortId, "likes"),
    (snapshot) =>
      onChange({
        count: snapshot.size,
        isLiked: uid ? snapshot.docs.some((item) => item.id === uid) : false,
      }),
    () => onChange({ count: 0, isLiked: false }),
  );
}

export async function setLiked(shortId: string, uid: string, liked: boolean): Promise<void> {
  const ref = doc(db(), "shorts", shortId, "likes", uid);
  if (liked) await setDoc(ref, { createdAt: serverTimestamp() });
  else await deleteDoc(ref);
}
