import Link from "next/link";

import { MainNav } from "@/components/layout/main-nav";
import { PassLink } from "@/components/layout/pass-link";
import { UserMenu } from "@/components/layout/user-menu";
import { Icon } from "@/components/ui/icon";
import { ROUTES, SITE_CONFIG } from "@/lib/constants";

export function SiteHeader() {
  return (
    <header className="header-scrolled fixed inset-x-3 top-3 z-50 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-full border border-foreground/8 bg-surface/60 py-2 pr-2 pl-3.5 backdrop-blur-xl sm:inset-x-6 sm:top-5 sm:py-2.5 sm:pr-2.5 sm:pl-5 md:rounded-3xl lg:rounded-full">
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

      <MainNav />

      <div className="ml-auto flex items-center gap-2">
        <PassLink />
        <Link
          href={ROUTES.search}
          aria-label="Search"
          className="hidden size-11 shrink-0 items-center justify-center rounded-full bg-foreground/8 transition-colors hover:bg-foreground/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:flex"
        >
          <Icon name="search" className="size-4.5" />
        </Link>
        <UserMenu />
      </div>
    </header>
  );
}
