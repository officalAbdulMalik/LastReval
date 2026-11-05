import { Icon } from "@/components/ui/icon";
import type { FaqGroup } from "@/features/support/types";

type FaqListProps = {
  groups: readonly FaqGroup[];
};

/** Grouped questions using native disclosure widgets (keyboard-accessible, no JS). */
export function FaqList({ groups }: FaqListProps) {
  return (
    <div className="flex flex-col gap-10">
      {groups.map((group) => (
        <section
          key={group.id}
          id={group.id}
          aria-labelledby={`${group.id}-heading`}
          className="flex scroll-mt-32 flex-col gap-3"
        >
          <h2 id={`${group.id}-heading`} className="font-display text-2xl font-bold tracking-tight">
            {group.title}
          </h2>
          {group.items.map((item) => (
            <details
              key={item.question}
              className="group rounded-2xl border border-line bg-surface open:border-line-strong"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-5 font-semibold focus-visible:outline-2 focus-visible:outline-accent">
                {item.question}
                <Icon
                  name="chevron-down"
                  className="size-5 shrink-0 text-soft transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="px-5 pb-5 leading-relaxed text-bright">{item.answer}</p>
            </details>
          ))}
        </section>
      ))}
    </div>
  );
}
