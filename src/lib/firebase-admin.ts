import "server-only";

import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

import { firebaseConfig, firebaseEmulatorsEnabled } from "@/lib/env";
import { AUTH_EMULATOR_PORT, EMULATOR_HOST, FIRESTORE_EMULATOR_PORT } from "@/lib/firebase";
import { firebaseServiceAccount } from "@/lib/server-env";

const ADMIN_APP_NAME = "lastreveal-admin";

/** Privileged Firebase access for the server (bypasses security rules). Null if not set up. */
function adminApp(): App | null {
  if (getApps().some((app) => app.name === ADMIN_APP_NAME)) return getApp(ADMIN_APP_NAME);
  if (!firebaseConfig) return null;

  if (firebaseEmulatorsEnabled) {
    // The Admin SDK finds the emulators through these variables and then needs no credentials.
    process.env.FIRESTORE_EMULATOR_HOST = `${EMULATOR_HOST}:${FIRESTORE_EMULATOR_PORT}`;
    process.env.FIREBASE_AUTH_EMULATOR_HOST = `${EMULATOR_HOST}:${AUTH_EMULATOR_PORT}`;
    return initializeApp({ projectId: firebaseConfig.projectId }, ADMIN_APP_NAME);
  }
  if (!firebaseServiceAccount) return null;
  return initializeApp(
    {
      projectId: firebaseServiceAccount.project_id,
      credential: cert({
        projectId: firebaseServiceAccount.project_id,
        clientEmail: firebaseServiceAccount.client_email,
        privateKey: firebaseServiceAccount.private_key,
      }),
    },
    ADMIN_APP_NAME,
  );
}

export function getAdminFirestore(): Firestore | null {
  const app = adminApp();
  return app ? getFirestore(app) : null;
}

export function getAdminAuth(): Auth | null {
  const app = adminApp();
  return app ? getAuth(app) : null;
}
