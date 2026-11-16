import Link from "next/link";

type SectionHeaderProps = {
  id: string;
  title: string;
  link?: { label: string; href: string };
};

export function SectionHeader({ id, title, link }: SectionHeaderProps) {
  return (
    <div className="mb-5 flex items-baseline justify-between gap-4">
      <h2 id={id} className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
        {title}
      </h2>
      {link ? (
        <Link
          href={link.href}
          className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-soft transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
        >
          {link.label}
        </Link>
      ) : null}
    </div>
  );
}
