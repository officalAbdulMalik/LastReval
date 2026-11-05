import "server-only";

import type { CreationKind } from "@/features/create/types";

const CREATION_KINDS: readonly CreationKind[] = [
  { id: "movie", label: "Movie", description: "From one idea", icon: "film" },
  { id: "music-video", label: "Music video", description: "From a song", icon: "music" },
  { id: "trailer", label: "Trailer", description: "Cut from your movie", icon: "clapperboard" },
  { id: "ad-video", label: "Ad video", description: "From product photos", icon: "megaphone" },
  { id: "story", label: "Story", description: "Fable with narrator", icon: "book" },
  { id: "comic", label: "Comic", description: "Manga or webtoon", icon: "speech-bubble" },
  { id: "audio-story", label: "Audio story", description: "Read aloud", icon: "headphones" },
  { id: "kids-lesson", label: "Kids lesson", description: "Teach your child", icon: "star" },
];

export async function getCreationKinds(): Promise<readonly CreationKind[]> {
  return CREATION_KINDS;
}
