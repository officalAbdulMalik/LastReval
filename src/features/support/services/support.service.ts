import "server-only";

import type { FaqGroup, LegalSection } from "@/features/support/types";

// Help and legal copy. The legal sections are drafts in plain language and must be
// replaced with text reviewed by a lawyer before launch.

const FAQ_GROUPS: readonly FaqGroup[] = [
  {
    id: "watching",
    title: "Watching",
    items: [
      {
        question: "Do I need an account to watch?",
        answer:
          "No. Everything is free to browse and watch. An account adds My List, comments, likes and picking up where you left off.",
      },
      {
        question: "What are Shorts?",
        answer:
          "Shorts are quick vertical clips from our series and films. Scroll to the next one, tap the speaker to unmute, and tap “Watch” to open the full title.",
      },
      {
        question: "Can I continue on another device?",
        answer:
          "Yes. When you’re signed in, your place in every title is saved, so you can start on your phone and finish on your laptop.",
      },
      {
        question: "A video won’t play. What can I do?",
        answer:
          "Check your connection, then press “Try again” on the player. If it keeps happening, email us with the title and your browser.",
      },
    ],
  },
  {
    id: "account",
    title: "Account & sign-in",
    items: [
      {
        question: "How do I create an account?",
        answer:
          "Select “Sign in” in the top corner, then “Create an account”. You can use your email address or continue with Google.",
      },
      {
        question: "I forgot my password.",
        answer: "On the sign-in screen choose “Forgot password?” and we’ll email you a reset link.",
      },
      {
        question: "Can I delete a comment?",
        answer: "Yes — your own comments show a “Delete” link underneath them.",
      },
    ],
  },
];

const TERMS: readonly LegalSection[] = [
  {
    heading: "Using the service",
    body: "LastReveal is a personal streaming service. You may watch titles for your own, non-commercial use on devices linked to your account.",
  },
  {
    heading: "Your account",
    body: "You are responsible for activity on your account and for keeping your sign-in details private. Profiles you create share your plan’s screen limit.",
  },
  {
    heading: "Plans and payments",
    body: "Plans renew automatically each billing period until cancelled. Prices and plan features may change; we will tell you before a change affects you.",
  },
  {
    heading: "Content",
    body: "Titles, artwork and other content are owned by LastReveal or its partners and may not be copied, redistributed or shown publicly.",
  },
  {
    heading: "Changes to these terms",
    body: "We may update these terms. If a change is significant we will notify you before it takes effect.",
  },
];

const PRIVACY: readonly LegalSection[] = [
  {
    heading: "What we collect",
    body: "Account details you give us, what you watch and when, and basic device information needed to stream reliably.",
  },
  {
    heading: "How we use it",
    body: "To run your account, keep your place in titles, recommend things you might enjoy, and keep the service secure.",
  },
  {
    heading: "What we never do",
    body: "We do not sell your personal information.",
  },
  {
    heading: "Your choices",
    body: "You can see, download or delete your viewing history, and close your account at any time.",
  },
];

export async function getFaqGroups(): Promise<readonly FaqGroup[]> {
  return FAQ_GROUPS;
}

export async function getTerms(): Promise<readonly LegalSection[]> {
  return TERMS;
}

export async function getPrivacyPolicy(): Promise<readonly LegalSection[]> {
  return PRIVACY;
}
