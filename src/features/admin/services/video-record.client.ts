import { doc, onSnapshot } from "firebase/firestore";

import { videoRecordSchema, type VideoRecord } from "@/features/media/schemas/video-record.schema";
import { getFirebase } from "@/lib/firebase";

/** Live encoding state of one uploaded video (admins only). */
export function subscribeToVideoRecord(
  videoId: string,
  onChange: (record: VideoRecord | null) => void,
  onError: () => void,
): () => void {
  const firebase = getFirebase();
  if (!firebase) {
    onError();
    return () => undefined;
  }
  return onSnapshot(
    doc(firebase.db, "videos", videoId),
    (snapshot) => {
      const parsed = videoRecordSchema.safeParse(snapshot.data());
      onChange(parsed.success ? parsed.data : null);
    },
    onError,
  );
}
