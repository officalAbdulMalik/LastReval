import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

import { firebaseConfig } from "@/lib/env";

type FirebaseClients = { app: FirebaseApp; auth: Auth; db: Firestore };

let clients: FirebaseClients | null = null;

/** Lazily creates the Firebase clients once. Returns null when Firebase isn't configured. */
export function getFirebase(): FirebaseClients | null {
  if (!firebaseConfig) return null;
  if (clients) return clients;

  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  clients = { app, auth: getAuth(app), db: getFirestore(app) };
  return clients;
}

export const isFirebaseConfigured = firebaseConfig !== null;
