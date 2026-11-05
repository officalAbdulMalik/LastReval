import Link from "next/link";

import { ROUTES, SITE_CONFIG } from "@/lib/constants";

const FOOTER_LINKS = [
  { label: "Terms", href: ROUTES.terms },
  { label: "Privacy", href: ROUTES.privacy },
  { label: "Help", href: ROUTES.help },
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
    <footer className="flex flex-wrap justify-between gap-x-8 gap-y-4 border-t border-line px-4 py-8 text-sm text-muted sm:px-8 lg:px-14">
      <p>
        © {year} {SITE_CONFIG.name}
      </p>
      <nav aria-label="Footer">
        <ul className="flex flex-wrap gap-6">
          {FOOTER_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-sm text-soft transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
