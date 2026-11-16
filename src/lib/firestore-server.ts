import "server-only";

import { getApp, getApps, initializeApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore/lite";

import { firebaseConfig, firebaseEmulatorsEnabled } from "@/lib/env";
import { EMULATOR_HOST, FIRESTORE_EMULATOR_PORT } from "@/lib/firebase";

// A separate named app keeps the server's lightweight Firestore client apart from the
// browser's full one. It reads only public data (published catalogue), so it needs no sign-in.
const SERVER_APP_NAME = "lumora-server";

let db: Firestore | null = null;

/** Firestore for Server Components. Null when Firebase isn't configured. */
export function getServerFirestore(): Firestore | null {
  if (!firebaseConfig) return null;
  if (db) return db;

  const app = getApps().some((existing) => existing.name === SERVER_APP_NAME)
    ? getApp(SERVER_APP_NAME)
    : initializeApp(firebaseConfig, SERVER_APP_NAME);
  db = getFirestore(app);
  if (firebaseEmulatorsEnabled)
    connectFirestoreEmulator(db, EMULATOR_HOST, FIRESTORE_EMULATOR_PORT);
  return db;
}
