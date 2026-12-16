import "server-only";

import { getBucket } from "@/lib/google-cloud";
import { firebaseServiceAccount, imageBucket } from "@/lib/server-env";

/** Uploaded images never change under the same name, so browsers and CDNs may keep them. */
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";

/** True when the server can store backdrop images. */
export const imageStorageConfigured = Boolean(imageBucket && firebaseServiceAccount);

/** An image storage failure whose message is safe to show the admin. */
export class ImageStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageStorageError";
  }
}

/** Stores a public image and returns its address. */
export async function savePublicImage(path: string, file: File): Promise<string> {
  const bucket = imageBucket ? getBucket(imageBucket) : null;
  if (!imageBucket || !bucket)
    throw new ImageStorageError("Image storage isn’t set up on the server.");
  await bucket.file(path).save(Buffer.from(await file.arrayBuffer()), {
    resumable: false,
    contentType: file.type,
    metadata: { cacheControl: IMMUTABLE_CACHE },
  });
  return `https://storage.googleapis.com/${imageBucket}/${path}`;
}
