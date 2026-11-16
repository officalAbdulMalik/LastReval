import { doc, onSnapshot, setDoc, Timestamp } from "firebase/firestore";
import { z } from "zod";

import type { PreviewUsage } from "@/features/billing/types";
import { getFirebase } from "@/lib/firebase";

/** The free minutes refill this long after the first one is used. */
export const PREVIEW_WINDOW_MS = 24 * 60 * 60 * 1000;

const LOCAL_KEY = "lastreveal.preview-usage";

const storedUsageSchema = z.object({
  windowStart: z.number().nonnegative(),
  usedSeconds: z.number().nonnegative(),
});

/** Where a viewer's usage is kept: their account when signed in, otherwise this browser. */
export type PreviewUsageStore = {
  subscribe: (onChange: (usage: PreviewUsage | null) => void, onError: () => void) => () => void;
  save: (usage: PreviewUsage) => Promise<void>;
};

function usageRef(uid: string) {
  const firebase = getFirebase();
  if (!firebase) throw new Error("Firebase not configured");
  return doc(firebase.db, "users", uid, "usage", "preview");
}

export function accountUsageStore(uid: string): PreviewUsageStore {
  return {
    subscribe: (onChange, onError) =>
      onSnapshot(
        usageRef(uid),
        (snapshot) => {
          const data = snapshot.data();
          const windowStart: unknown = data?.windowStart;
          const usedSeconds: unknown = data?.usedSeconds;
          onChange(
            windowStart instanceof Timestamp && typeof usedSeconds === "number"
              ? { windowStart: windowStart.toMillis(), usedSeconds }
              : null,
          );
        },
        onError,
      ),
    save: async ({ windowStart, usedSeconds }) => {
      await setDoc(usageRef(uid), { windowStart: Timestamp.fromMillis(windowStart), usedSeconds });
    },
  };
}

/** Browser storage can be blocked (private mode, site data off); usage then lasts the visit. */
export function browserUsageStore(): PreviewUsageStore {
  return {
    subscribe: (onChange) => {
      try {
        const parsed = storedUsageSchema.safeParse(
          JSON.parse(window.localStorage.getItem(LOCAL_KEY) ?? "null"),
        );
        onChange(parsed.success ? parsed.data : null);
      } catch {
        onChange(null);
      }
      return () => undefined;
    },
    save: async (usage) => {
      try {
        window.localStorage.setItem(LOCAL_KEY, JSON.stringify(usage));
      } catch {
        // Nothing to do: the in-memory count still applies for this visit.
      }
    },
  };
}
