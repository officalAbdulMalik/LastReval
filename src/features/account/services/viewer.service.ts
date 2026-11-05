import "server-only";

import type { Viewer } from "@/features/account/types";

// Sample signed-in viewer, until authentication exists.
export async function getViewer(): Promise<Viewer> {
  return { initials: "AM" };
}
