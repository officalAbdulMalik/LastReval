export const SITE_CONFIG = {
  name: "Lumora",
  tagline: "Unlimited dramas, films and series",
  description:
    "Stream original dramas, films and series in one place — with new episodes every week.",
  /** Placeholder: replace with the real support inbox before launch. */
  supportEmail: "support@lumora.example",
} as const;

/** Every internal link target. Section anchors point into the home page. */
export const ROUTES = {
  home: "/",
  shorts: "/shorts",
  series: "/series",
  films: "/films",
  newAndPopular: "/#browse",
  myList: "/my-list",
  watch: "/watch",
  title: "/title",
  search: "/search",
  account: "/account",
  signIn: "/sign-in",
  help: "/help",
  contact: "/help#contact",
  about: "/about",
  terms: "/terms",
  privacy: "/privacy",
} as const;
