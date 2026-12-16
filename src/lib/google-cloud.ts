import "server-only";

import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
import { getStorage, type Storage } from "firebase-admin/storage";

import { firebaseServiceAccount } from "@/lib/server-env";

// Cloud Storage and Cloud Run always use the real Google Cloud project, even when Firebase runs
// on the emulators, so they get their own app with the service account's credentials.
const MEDIA_APP_NAME = "lastreveal-media";

export type StorageBucket = ReturnType<Storage["bucket"]>;

function mediaApp(): App | null {
  if (getApps().some((app) => app.name === MEDIA_APP_NAME)) return getApp(MEDIA_APP_NAME);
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
    MEDIA_APP_NAME,
  );
}

/** A Cloud Storage bucket, or null when the service account isn't set up. */
export function getBucket(name: string): StorageBucket | null {
  const app = mediaApp();
  return app ? getStorage(app).bucket(name) : null;
}

/** An OAuth access token for Google Cloud REST APIs, as the service account. */
export async function getGoogleAccessToken(): Promise<string | null> {
  const credential = mediaApp()?.options.credential;
  if (!credential) return null;
  const { access_token: token } = await credential.getAccessToken();
  return token;
}

/** The Google Cloud project the service account belongs to. */
export const googleProjectId: string | null = firebaseServiceAccount?.project_id ?? null;
