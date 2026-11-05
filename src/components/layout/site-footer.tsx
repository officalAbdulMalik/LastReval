import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { ROUTES, SITE_CONFIG } from "@/lib/constants";

const FOOTER_LINKS = [
  { label: "About", href: ROUTES.about },
  { label: "Help", href: ROUTES.help },
  { label: "Contact", href: ROUTES.contact },
  { label: "Terms", href: ROUTES.terms },
  { label: "Privacy", href: ROUTES.privacy },
  { label: "Get the app", href: ROUTES.app },
] as const;

// Cached so the page can be prerendered; the year refreshes on each build.
async function getCopyrightYear(): Promise<number> {
  "use cache";
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await getCopyrightYear();

  return (
    <footer className="relative overflow-hidden border-t border-line bg-surface/60">
      <div
        aria-hidden="true"
        className="absolute -top-40 left-1/2 size-130 -translate-x-1/2 rounded-full bg-radial from-accent/10 to-transparent to-65%"
      />
      <div className="relative flex flex-col items-center gap-6 px-4 py-14 text-center sm:px-8">
        <Link
          href={ROUTES.home}
          className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Icon name="play" className="size-5" />
          </span>
          <span className="font-display text-3xl font-extrabold tracking-tight">
            {SITE_CONFIG.name}
          </span>
        </Link>
        <p className="max-w-md text-soft">{SITE_CONFIG.description}</p>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap justify-center gap-y-2 text-sm font-semibold">
            {FOOTER_LINKS.map((link) => (
              <li
                key={link.href}
                className="flex items-center after:mx-4 after:h-3.5 after:w-px after:bg-line-strong last:after:hidden"
              >
                <Link
                  href={link.href}
                  className="rounded-sm text-bright transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="text-sm text-muted">
          © {year} {SITE_CONFIG.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
