export const SITE_CONFIG = {
  name: "Lumora",
  tagline: "Watch and create AI movies",
  description:
    "Watch AI-made movies and series, or turn one idea into your own movie, trailer, comic or story.",
} as const;

/** Every internal link target. Section anchors point into the home page. */
export const ROUTES = {
  home: "/",
  exploreSection: "/#explore",
  createSection: "/#create",
  studioSection: "/#studio",
  browse: "/browse",
  create: "/create",
  studio: "/studio",
  myMovies: "/my-movies",
  watch: "/watch",
  history: "/history",
  creators: "/creators",
  search: "/search",
  account: "/account",
  credits: "/credits",
  terms: "/terms",
  privacy: "/privacy",
  help: "/help",
  app: "/app",
} as const;
