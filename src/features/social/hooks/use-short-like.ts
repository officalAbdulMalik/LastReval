"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { setLiked, subscribeToLikes } from "@/features/social/services/social.client";
import { isFirebaseConfigured } from "@/lib/firebase";

/** Live like count for a short and whether the viewer has liked it. */
export function useShortLike(shortId: string) {
  const { status, user } = useAuth();
  const uid = user?.uid;
  const [likes, setLikes] = useState({ count: 0, isLiked: false });

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return subscribeToLikes(shortId, uid, setLikes);
  }, [shortId, uid]);

  const toggle = async () => {
    if (!uid) return;
    const next = !likes.isLiked;
    setLikes((current) => ({ count: current.count + (next ? 1 : -1), isLiked: next }));
    await setLiked(shortId, uid, next).catch(() =>
      setLikes((current) => ({ count: current.count + (next ? -1 : 1), isLiked: !next })),
    );
  };

  return { ...likes, canLike: status === "signed-in", toggle };
}
