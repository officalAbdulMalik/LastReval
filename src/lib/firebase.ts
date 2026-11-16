import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";

import { firebaseConfig, firebaseEmulatorsEnabled } from "@/lib/env";

type FirebaseClients = { app: FirebaseApp; auth: Auth; db: Firestore };

// Must match the "emulators" ports in firebase.json.
export const EMULATOR_HOST = "127.0.0.1";
export const AUTH_EMULATOR_PORT = 9099;
export const FIRESTORE_EMULATOR_PORT = 8080;

let clients: FirebaseClients | null = null;

/** Lazily creates the Firebase clients once. Returns null when Firebase isn't configured. */
export function getFirebase(): FirebaseClients | null {
  if (!firebaseConfig) return null;
  if (clients) return clients;

  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  // Local testing: everything stays on this machine (see docs/TESTING.md).
  if (firebaseEmulatorsEnabled) {
    connectAuthEmulator(auth, `http://${EMULATOR_HOST}:${AUTH_EMULATOR_PORT}`, {
      disableWarnings: true,
    });
    connectFirestoreEmulator(db, EMULATOR_HOST, FIRESTORE_EMULATOR_PORT);
  }

  clients = { app, auth, db };
  return clients;
}

export const isFirebaseConfigured = firebaseConfig !== null;
