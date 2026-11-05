import "server-only";

import type { Creator } from "@/features/creators/types";

// Sample creators from the design, served until a database is connected.
const SUGGESTED_CREATORS: readonly Creator[] = [
  {
    id: "mira-okafor",
    name: "Mira Okafor",
    initials: "MO",
    followers: "12.4K",
    avatarColor: "#5A2F3E",
  },
  {
    id: "night-shift",
    name: "Night Shift",
    initials: "NS",
    followers: "8.1K",
    avatarColor: "#2E2B30",
  },
  {
    id: "rana-films",
    name: "Rana Films",
    initials: "RF",
    followers: "6.7K",
    avatarColor: "#6B3A16",
  },
  {
    id: "hollow-tapes",
    name: "Hollow Tapes",
    initials: "HT",
    followers: "5.2K",
    avatarColor: "#8A1B10",
  },
  {
    id: "mr-velvet",
    name: "Mr. Velvet",
    initials: "MV",
    followers: "4.9K",
    avatarColor: "#2A1B6E",
  },
  {
    id: "grey-lantern",
    name: "Grey Lantern",
    initials: "GL",
    followers: "3.3K",
    avatarColor: "#0B3A55",
  },
];

export async function getSuggestedCreators(): Promise<readonly Creator[]> {
  return SUGGESTED_CREATORS;
}
