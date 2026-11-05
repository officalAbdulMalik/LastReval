import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/ui/icon";

type EmptyStateProps = {
  icon: IconName;
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-line px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-surface text-accent">
        <Icon name={icon} className="size-6" />
      </span>
      <p className="font-display text-xl font-bold">{title}</p>
      <p className="max-w-md text-soft">{description}</p>
      {action}
    </div>
  );
}
