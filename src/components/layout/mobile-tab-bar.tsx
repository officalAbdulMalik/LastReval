"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon, type IconName } from "@/components/ui/icon";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const TABS: readonly { label: string; href: string; icon: IconName; matches: readonly string[] }[] =
  [
    {
      label: "Home",
      href: ROUTES.home,
      icon: "home",
      matches: [ROUTES.home, ROUTES.series, ROUTES.films, ROUTES.title, ROUTES.watch],
    },
    { label: "Shorts", href: ROUTES.shorts, icon: "play", matches: [ROUTES.shorts] },
    { label: "Search", href: ROUTES.search, icon: "search", matches: [ROUTES.search] },
    { label: "My List", href: ROUTES.myList, icon: "bookmark", matches: [ROUTES.myList] },
    {
      label: "Account",
      href: ROUTES.account,
      icon: "user",
      matches: [ROUTES.account, ROUTES.plans],
    },
  ];

/** A tab owns its routes and everything under them; Home owns only the root itself. */
function isOnRoute(pathname: string, route: string): boolean {
  if (pathname === route) return true;
  return route !== ROUTES.home && pathname.startsWith(`${route}/`);
}

/**
 * Phones only: the app's bottom tab bar. A frosted pill floating above the home indicator;
 * only the current tab shows its label.
 */
export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Tabs"
      className="fixed inset-x-3 bottom-tabbar z-50 rounded-full border border-foreground/10 bg-surface/80 p-1.5 shadow-2xl shadow-black/50 backdrop-blur-xl md:hidden"
    >
      <ul className="flex items-center justify-between gap-1">
        {TABS.map((tab) => {
          const isCurrent = tab.matches.some((route) => isOnRoute(pathname, route));
          return (
            <li key={tab.href} className={cn(isCurrent ? "flex-[2.2]" : "flex-1")}>
              <Link
                href={tab.href}
                aria-label={tab.label}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex h-12 items-center justify-center gap-1.5 rounded-full text-sm font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:transition-[background-color,flex]",
                  isCurrent
                    ? "bg-accent text-accent-foreground shadow-lg shadow-accent/25"
                    : "text-soft hover:text-foreground",
                )}
              >
                <Icon name={tab.icon} className="size-5.5 shrink-0" />
                {isCurrent ? <span className="truncate">{tab.label}</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
