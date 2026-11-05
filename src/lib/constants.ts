export const SITE_CONFIG = {
  name: "Lumora",
  tagline: "Unlimited dramas, films and series",
  description:
    "Stream original dramas, films and series in one place — with new episodes every week.",
} as const;

/** Every internal link target. Section anchors point into the home page. */
export const ROUTES = {
  home: "/",
  series: "/series",
  films: "/films",
  newAndPopular: "/#browse",
  myList: "/my-list",
  browse: "/browse",
  watch: "/watch",
  title: "/title",
  history: "/history",
  search: "/search",
  account: "/account",
  terms: "/terms",
  privacy: "/privacy",
  help: "/help",
  about: "/about",
  contact: "/contact",
  app: "/app",
} as const;
