import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { panel } from "./ui";

/** A panel that explains why something is empty and what to do next. */
export default function EmptyState({
  icon: Icon,
  title,
  text,
  action,
  plain = false,
  heading: Heading = "h2",
}: {
  icon: LucideIcon;
  title: string;
  text: ReactNode;
  action?: ReactNode;
  /** Render without the white panel (when already inside one). */
  plain?: boolean;
  /** Use "h1" when this is the only thing on the page. */
  heading?: "h1" | "h2";
}) {
  return (
    <div className={`${plain ? "" : `${panel} `}flex flex-col items-center px-6 py-14 text-center`}>
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ocean/10 text-ocean">
        <Icon size={20} aria-hidden="true" />
      </span>
      <Heading className="mt-5 text-base font-semibold tracking-[-0.01em]">{title}</Heading>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-neutral-500">{text}</p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}
