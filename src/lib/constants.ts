export const SITE_CONFIG = {
  name: "LastReveal",
  tagline: "Unlimited dramas, films and series",
  description:
    "Stream original dramas, films and series in one place — with new episodes every week.",
  /** Placeholder: replace with the real support inbox before launch. */
  supportEmail: "support@lumora.example",
  /** Browser UI colour on phones; matches the `--background` token in globals.css. */
  themeColor: "#07070a",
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
  plans: "/plans",
  plansSuccess: "/plans/success",
  signIn: "/sign-in",
  help: "/help",
  contact: "/help#contact",
  about: "/about",
  terms: "/terms",
  privacy: "/privacy",
  admin: "/admin",
  adminNewTitle: "/admin/titles/new",
  adminTitle: "/admin/titles",
  adminShorts: "/admin/shorts",
  adminVideos: "/admin/videos",
} as const;

/**
 * Cache Components need at least one static param per dynamic route at build time. While no
 * titles are published yet, routes prerender this id instead; it matches no title (→ 404).
 */
export const STATIC_PARAM_PLACEHOLDER = "__placeholder__";

/**
 * Push-notification topic for a title. The mobile app subscribes to it for titles in My List;
 * an admin sends "new episode" messages to it from the Firebase console. Keep in step with
 * the app's `NotificationTopics`.
 */
export function showNotificationTopic(showId: string): string {
  return `show-${showId}`;
}
