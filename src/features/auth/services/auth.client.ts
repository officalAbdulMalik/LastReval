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
  "auth/cancelled-popup-request": "Google sign-in was closed before it finished.",
  "auth/popup-blocked":
    "Your browser blocked the Google sign-in window. Allow pop-ups and try again.",
  "auth/unauthorized-domain":
    "Google sign-in isn’t enabled for this web address yet. Use email for now.",
  "auth/account-exists-with-different-credential":
    "You already have an account with this email. Sign in with your password instead.",
  "auth/user-disabled": "This account has been disabled. Contact support for help.",
  "auth/operation-not-allowed": "This sign-in method isn’t enabled yet.",
  "permission-denied": "We couldn’t set up your profile. Please try again.",
};

/** Converts Firebase errors into a message that is safe to show users. */
export function authErrorMessage(error: unknown): string {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  const message = FRIENDLY_ERRORS[code];
  if (message) return message;

  // Unknown cases: keep the technical code in the console for diagnosis, never on screen.
  console.error("Unhandled auth error", code || error);
  return "Something went wrong. Please try again.";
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
  // Profile updates don't notify listeners; a token refresh makes the new name show at once.
  await user.getIdToken(true);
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

/** The signed-in user's Firebase ID token, which Server Actions use to identify the caller. */
export async function getIdToken(): Promise<string> {
  const { auth } = requireFirebase();
  const user = auth.currentUser;
  if (!user) throw Object.assign(new Error("Not signed in"), { code: "auth/no-current-user" });
  return user.getIdToken();
}

/**
 * The viewer's ID token once Firebase has restored the session, or null when signed out (or
 * Firebase isn't set up). Unlike `getIdToken`, it waits rather than failing during page load.
 */
export async function getOptionalIdToken(): Promise<string | null> {
  const firebase = getFirebase();
  if (!firebase) return null;
  await firebase.auth.authStateReady();
  return firebase.auth.currentUser ? firebase.auth.currentUser.getIdToken() : null;
}

/**
 * Whether the signed-in user's token carries the `admin: true` custom claim, which the streaming
 * API requires for uploads and video management. `refresh` fetches a new token, so a claim added
 * since sign-in is picked up without signing out.
 */
export async function hasAdminClaim(refresh = false): Promise<boolean> {
  const firebase = getFirebase();
  if (!firebase) return false;
  await firebase.auth.authStateReady();
  const user = firebase.auth.currentUser;
  if (!user) return false;
  const { claims } = await user.getIdTokenResult(refresh);
  return claims.admin === true;
}
