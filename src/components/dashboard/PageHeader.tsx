import type { ReactNode } from "react";

/** Title block at the top of each dashboard page. */
export default function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: string;
  description?: string;
  eyebrow?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <div className="mb-3">{eyebrow}</div>}
        <h1 className="text-3xl font-semibold tracking-[-0.04em] text-neutral-950 sm:text-[2.5rem] sm:leading-[1.1]">
          {title}
        </h1>
        {description && <p className="mt-2 text-[15px] text-neutral-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Panel heading row: title + optional subtitle on the left, action on the right. */
export function PanelHeader({
  id,
  title,
  subtitle,
  action,
}: {
  id?: string;
  title: string;
  subtitle?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 id={id} className="text-base font-semibold tracking-[-0.01em] text-neutral-950">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-neutral-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
