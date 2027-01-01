import type { LucideIcon } from 'lucide-react';

type IconBadgeProps = {
  Icon: LucideIcon;
};

export function IconBadge({ Icon }: IconBadgeProps) {
  return (
    <span className="inline-flex size-16 items-center justify-center rounded-lg bg-brand-tint text-brand-text">
      <Icon aria-hidden className="size-8" />
    </span>
  );
}
