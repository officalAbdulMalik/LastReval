"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", href: ROUTES.home },
  { label: "Shorts", href: ROUTES.shorts },
  { label: "Series", href: ROUTES.series },
  { label: "Films", href: ROUTES.films },
  { label: "New & Popular", href: ROUTES.newAndPopular },
  { label: "My List", href: ROUTES.myList },
] as const;

/** Main navigation (tablet and up; phones use the bottom tab bar). Highlights the current page. */
export function MainNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="order-last hidden w-full md:block lg:order-none lg:w-auto lg:flex-1"
    >
      <ul className="scrollbar-none flex gap-0.5 overflow-x-auto mask-r-from-80% lg:mask-none">
        {NAV_ITEMS.map((item) => {
          const isCurrent = item.href === pathname;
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
  );
}
