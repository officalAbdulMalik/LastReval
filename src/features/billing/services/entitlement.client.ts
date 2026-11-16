import { doc, onSnapshot, Timestamp } from "firebase/firestore";

import type { Entitlement } from "@/features/billing/types";
import { getFirebase } from "@/lib/firebase";

/** Live view of the viewer's pass (null when they have never bought one). */
export function subscribeToEntitlement(
  uid: string,
  onChange: (entitlement: Entitlement | null) => void,
  onError: () => void,
): () => void {
  const firebase = getFirebase();
  if (!firebase) {
    onError();
    return () => undefined;
  }
  return onSnapshot(
    doc(firebase.db, "entitlements", uid),
    (snapshot) => {
      const data = snapshot.data();
      if (!data || !(data.expiresAt instanceof Timestamp)) {
        onChange(null);
        return;
      }
      onChange({
        plan: data.plan === "monthly" ? "monthly" : "daily",
        expiresAt: data.expiresAt.toDate(),
        cancelAtPeriodEnd: data.cancelAtPeriodEnd === true,
      });
    },
    onError,
  );
}
