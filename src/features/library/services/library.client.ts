import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { getFirebase } from "@/lib/firebase";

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
