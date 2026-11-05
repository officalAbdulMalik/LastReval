import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { ROUTES, SITE_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", href: ROUTES.home },
  { label: "Series", href: ROUTES.series },
  { label: "Films", href: ROUTES.films },
  { label: "New & Popular", href: ROUTES.newAndPopular },
  { label: "My List", href: ROUTES.myList },
] as const;

const ROUND_CONTROL =
  "flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

type SiteHeaderProps = {
  viewer: { initials: string };
  currentPath: string;
};

export function SiteHeader({ viewer, currentPath }: SiteHeaderProps) {
  return (
    <header className="header-scrolled absolute inset-x-3 top-3 z-50 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-3xl border border-foreground/8 bg-surface/60 py-2.5 pr-2.5 pl-5 backdrop-blur-xl sm:inset-x-6 sm:top-5 sm:rounded-full md:fixed">
      <Link
        href={ROUTES.home}
        className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <span className="flex size-7.5 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon name="play" className="size-3.5" />
        </span>
        <span className="font-display text-xl font-extrabold tracking-tight">
          {SITE_CONFIG.name}
        </span>
      </Link>

      <nav aria-label="Main" className="order-last w-full md:order-none md:w-auto md:flex-1">
        <ul className="scrollbar-none flex gap-0.5 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const isCurrent = item.href === currentPath;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    "block rounded-full px-4 py-2.5 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-accent",
                    isCurrent
                      ? "bg-inverse font-bold text-inverse-foreground"
                      : "font-semibold text-bright hover:text-accent",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <Link
          href={ROUTES.search}
          aria-label="Search"
          className={cn(ROUND_CONTROL, "bg-foreground/8 hover:bg-foreground/15")}
        >
          <Icon name="search" className="size-4.5" />
        </Link>
        <Link
          href={ROUTES.account}
          aria-label="Account"
          className={cn(ROUND_CONTROL, "bg-avatar text-sm font-bold hover:bg-line-strong")}
        >
          {viewer.initials}
        </Link>
      </div>
    </header>
  );
}
