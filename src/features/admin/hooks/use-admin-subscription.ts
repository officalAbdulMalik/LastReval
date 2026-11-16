"use client";

import { useEffect, useState } from "react";

export type SubscriptionState<T> =
  { status: "loading" } | { status: "error" } | { status: "ready"; data: T };

/**
 * Follows a live Firestore subscription. `subscribe` must be stable for a given `key`;
 * changing `key` restarts it.
 */
export function useAdminSubscription<T>(
  key: string,
  subscribe: (onChange: (data: T) => void, onError: () => void) => () => void,
): SubscriptionState<T> {
  const [state, setState] = useState<{ key: string; value: SubscriptionState<T> }>({
    key,
    value: { status: "loading" },
  });

  useEffect(
    () =>
      subscribe(
        (data) => setState({ key, value: { status: "ready", data } }),
        () => setState({ key, value: { status: "error" } }),
      ),
    // `subscribe` is recreated each render; `key` identifies what it subscribes to.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return state.key === key ? state.value : { status: "loading" };
}
