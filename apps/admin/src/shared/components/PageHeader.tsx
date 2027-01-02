import type { ReactNode } from 'react';

type PageHeaderProps = {
  title: string;
  description: string;
  /** Main button of the page */
  action?: ReactNode;
};

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-h1">{title}</h1>
        <p className="mt-1 text-ink-soft">{description}</p>
      </div>
      {action}
    </div>
  );
}
