"use client";

import { subscribeToIsAdmin } from "@/features/admin/services/admin-catalog.client";
import { useAdminSubscription } from "@/features/admin/hooks/use-admin-subscription";

/** Whether the signed-in account is listed in admins/{uid}. */
export function useIsAdmin(uid: string | null) {
  return useAdminSubscription<boolean>(`admin:${uid ?? ""}`, (onChange, onError) => {
    if (!uid) {
      onChange(false);
      return () => undefined;
    }
    return subscribeToIsAdmin(uid, onChange, onError);
  });
}
