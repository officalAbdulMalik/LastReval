import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-container";
import { ButtonLink } from "@/components/ui/button-link";
import { Icon, type IconName } from "@/components/ui/icon";
import { getMediaCredits } from "@/features/catalog/services/catalog.service";
import { ROUTES, SITE_CONFIG } from "@/lib/constants";

export const metadata: Metadata = { title: "About" };

const PILLARS: readonly { icon: IconName; title: string; body: string }[] = [
  {
    icon: "clock",
    title: "Stories that fit your day",
    body: "Short episodes you can finish on a coffee break, and full-length films for when you have the evening.",
  },
  {
    icon: "film",
    title: "Original and only here",
    body: "Every series and film is made for LastReveal, by independent studios and storytellers we love.",
  },
  {
    icon: "tv",
    title: "Every screen you own",
    body: "Start on your phone, keep going on your TV. Your place, your list and your profiles follow you.",
  },
];

export default async function AboutPage() {
  const credits = await getMediaCredits();

  return (
    <PageContainer
      eyebrow={`About ${SITE_CONFIG.name}`}
      title="Where great stories glow in the dark"
      description={`${SITE_CONFIG.name} is a home for original dramas, films and series — from bite-sized mysteries to feature-length nights in.`}
    >
      <ul className="grid gap-5 md:grid-cols-3">
        {PILLARS.map((pillar) => (
          <li
            key={pillar.title}
            className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-7"
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Icon name={pillar.icon} className="size-6" />
            </span>
            <h2 className="font-display text-xl font-bold">{pillar.title}</h2>
            <p className="leading-relaxed text-soft">{pillar.body}</p>
          </li>
        ))}
      </ul>

      <section
        aria-labelledby="about-cta"
        className="flex flex-wrap items-center justify-between gap-6 rounded-4xl bg-accent p-8 text-accent-foreground sm:p-12"
      >
        <h2
          id="about-cta"
          className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
        >
          Ready to press play?
        </h2>
        <ButtonLink href={ROUTES.home} size="lg" variant="dark">
          <Icon name="play" className="size-5" />
          Start watching
        </ButtonLink>
      </section>

      <section aria-labelledby="credits-heading" className="flex flex-col gap-3">
        <h2 id="credits-heading" className="font-display text-lg font-bold">
          Sample media credits
        </h2>
        <ul className="flex flex-col gap-1 text-sm text-soft">
          {credits.map((credit) => (
            <li key={credit}>{credit}</li>
          ))}
        </ul>
      </section>
    </PageContainer>
  );
}
