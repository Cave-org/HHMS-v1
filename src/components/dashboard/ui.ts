/*
  Shared class names for the dashboard's shadcn-style look:
  neutral shell, black primary actions, light-gray secondary actions,
  white 24px panels with a hairline edge, and the soft blue accent (#CBDCEB).
*/

const btnBase =
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[26px] text-sm font-medium transition-all duration-150 ease-[cubic-bezier(.4,0,.2,1)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-neutral-400/50 disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-4";

export const btn = {
  primary: `${btnBase} h-9 bg-neutral-950 px-3.5 text-neutral-50 hover:bg-neutral-950/80`,
  secondary: `${btnBase} h-9 bg-neutral-100 px-3.5 text-neutral-900 hover:bg-neutral-200/70`,
  ghost: `${btnBase} h-9 px-3 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950`,
  /** Full-width, slightly taller versions for dialogs */
  primaryLg: `${btnBase} h-10 w-full bg-neutral-950 px-4 text-neutral-50 hover:bg-neutral-950/80`,
  secondaryLg: `${btnBase} h-10 w-full bg-neutral-100 px-4 text-neutral-900 hover:bg-neutral-200/70`,
};

export const panel = "rounded-3xl bg-white shadow-panel";

export const panelTitle = "text-base font-medium text-neutral-950";
export const panelText = "text-sm text-neutral-500";

export const input =
  "h-10 w-full rounded-xl border border-neutral-200 bg-white px-3.5 text-sm text-neutral-950 outline-none transition-[border-color,box-shadow] placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-[3px] focus:ring-neutral-400/25 focus-visible:outline-none";

/** Selectable option tile (radio cards inside dialogs) */
export function option(selected: boolean) {
  return `cursor-pointer rounded-2xl border p-3.5 text-left transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-neutral-400/40 ${
    selected
      ? "border-neutral-950 bg-white shadow-[0_0_0_1px_rgb(10_10_10)]"
      : "border-neutral-200 bg-white hover:bg-neutral-50"
  }`;
}
