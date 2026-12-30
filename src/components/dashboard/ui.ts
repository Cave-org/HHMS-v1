/*
  Shared class names for the dashboard.
  Palette: ocean #3674B5 (actions), cornflower #578FCA (hover), aqua #A1E3F9
  (soft highlights), mint #D1F8EF (calm surfaces and "paid / fixed" states).
  Spacing runs on a 4px grid: 24px panel padding, 24px gaps, 32px between sections.
*/

const btnBase =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[26px] text-sm font-medium transition-all duration-150 ease-[cubic-bezier(.4,0,.2,1)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ocean/30 disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-4";

export const btn = {
  primary: `${btnBase} h-10 bg-ocean px-4 text-white shadow-[0_1px_2px_rgb(54_116_181/0.25)] hover:bg-ocean-2`,
  secondary: `${btnBase} h-10 bg-neutral-100 px-4 text-neutral-900 hover:bg-neutral-200/70`,
  ghost: `${btnBase} h-9 px-3 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950`,
  /** Full-width versions for dialogs */
  primaryLg: `${btnBase} h-11 w-full bg-ocean px-4 text-white shadow-[0_1px_2px_rgb(54_116_181/0.25)] hover:bg-ocean-2`,
  secondaryLg: `${btnBase} h-11 w-full bg-neutral-100 px-4 text-neutral-900 hover:bg-neutral-200/70`,
};

/** Small text link used for "View all" in panel headers */
export const textLink =
  "inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2.5 text-sm font-medium text-ocean transition-colors hover:bg-ocean/8 [&_svg]:size-4";

export const panel = "rounded-3xl bg-white shadow-panel";
export const panelPad = "p-6";

export const panelTitle = "text-base font-semibold tracking-[-0.01em] text-neutral-950";
export const panelText = "text-sm text-neutral-500";

export const tag = "inline-flex items-center rounded-full bg-aqua/35 px-2.5 py-0.5 text-xs font-medium text-ocean-ink";

export const input =
  "h-11 w-full rounded-xl border border-neutral-200 bg-white px-3.5 text-sm text-neutral-950 outline-none transition-[border-color,box-shadow] placeholder:text-neutral-400 focus:border-ocean focus:ring-[3px] focus:ring-ocean/15 focus-visible:outline-none";

/** Selectable option tile (radio cards inside dialogs) */
export function option(selected: boolean) {
  return `cursor-pointer rounded-2xl border p-4 text-left transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ocean/30 ${
    selected
      ? "border-ocean bg-ocean/5 shadow-[0_0_0_1px_var(--color-ocean)]"
      : "border-neutral-200 bg-white hover:bg-neutral-50"
  }`;
}

/** Segmented filter tab */
export function tab(selected: boolean) {
  return `inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors ${
    selected
      ? "bg-ocean text-white shadow-[0_1px_2px_rgb(54_116_181/0.3)]"
      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 [.tab-strip_&]:hover:bg-white"
  }`;
}

/** The track filter tabs sit in: a soft tinted pill that scrolls sideways on small screens. */
export const tabStrip = "tab-strip flex max-w-full gap-1 overflow-x-auto rounded-full bg-canvas p-1";
