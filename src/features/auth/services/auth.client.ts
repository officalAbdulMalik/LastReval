import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

import type { SignInInput, SignUpInput } from "@/features/auth/schemas/auth.schema";
import { getFirebase } from "@/lib/firebase";

const FRIENDLY_ERRORS: Record<string, string> = {
  "auth/invalid-credential": "That email and password don’t match.",
  "auth/user-not-found": "There’s no account with that email.",
  "auth/wrong-password": "That email and password don’t match.",
  "auth/email-already-in-use": "An account with that email already exists. Try signing in.",
  "auth/weak-password": "Choose a stronger password (at least 8 characters).",
  "auth/too-many-requests": "Too many attempts. Wait a minute and try again.",
  "auth/network-request-failed": "You seem to be offline. Check your connection.",
  "auth/popup-closed-by-user": "Google sign-in was closed before it finished.",
  "auth/operation-not-allowed": "This sign-in method isn’t enabled yet.",
};

/** Converts Firebase errors into a message that is safe to show users. */
export function authErrorMessage(error: unknown): string {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  return FRIENDLY_ERRORS[code] ?? "Something went wrong. Please try again.";
}

function requireFirebase() {
  const firebase = getFirebase();
  if (!firebase) throw Object.assign(new Error("Firebase not configured"), { code: "config" });
  return firebase;
}

/** Creates the users/{uid} profile document the first time someone signs in. */
async function ensureProfile(user: User, displayName: string): Promise<void> {
  const { db } = requireFirebase();
  const ref = doc(db, "users", user.uid);
  const existing = await getDoc(ref);
  if (existing.exists()) return;

  await setDoc(ref, {
    displayName: displayName.slice(0, 60),
    email: user.email ?? "",
    createdAt: serverTimestamp(),
  });
}

export async function signIn({ email, password }: SignInInput): Promise<void> {
  const { auth } = requireFirebase();
  await signInWithEmailAndPassword(auth, email, password);
}

export async function signUp({ displayName, email, password }: SignUpInput): Promise<void> {
  const { auth } = requireFirebase();
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, { displayName });
  await ensureProfile(user, displayName);
}

export async function signInWithGoogle(): Promise<void> {
  const { auth } = requireFirebase();
  const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
  await ensureProfile(user, user.displayName ?? "Viewer");
}

export async function resetPassword(email: string): Promise<void> {
  const { auth } = requireFirebase();
  await sendPasswordResetEmail(auth, email);
}

export async function signOut(): Promise<void> {
  const { auth } = requireFirebase();
  await firebaseSignOut(auth);
}
