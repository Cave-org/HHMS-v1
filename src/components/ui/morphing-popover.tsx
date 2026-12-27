"use client";

/**
 * A button that grows into a small panel (and shrinks back), e.g. "Ask for
 * changes" opening into a note box. Adapted from motion-primitives'
 * MorphingPopover:
 * - respects the "reduce motion" setting
 * - returns keyboard focus to the button when it closes
 * - uses Harmony's colours
 *
 *   <MorphingPopover open={open} onOpenChange={setOpen}>
 *     <MorphingPopoverTrigger className="…">Ask for changes</MorphingPopoverTrigger>
 *     <MorphingPopoverContent className="…">…</MorphingPopoverContent>
 *   </MorphingPopover>
 */

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { AnimatePresence, MotionConfig, motion, type Transition, type Variants } from "motion/react";
import { useClickOutside } from "@/hooks/use-click-outside";
import { cn } from "@/lib/utils";

const TRANSITION: Transition = { type: "spring", bounce: 0.1, duration: 0.4 };

type MorphingPopoverContextValue = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  uniqueId: string;
  variants?: Variants;
};

const MorphingPopoverContext = createContext<MorphingPopoverContextValue | null>(null);

function usePopoverLogic({
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
}: {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
} = {}) {
  const uniqueId = useId();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = controlledOpen ?? uncontrolledOpen;

  const open = () => {
    if (controlledOpen === undefined) setUncontrolledOpen(true);
    onOpenChange?.(true);
  };

  const close = () => {
    if (controlledOpen === undefined) setUncontrolledOpen(false);
    onOpenChange?.(false);
  };

  return { isOpen, open, close, uniqueId };
}

export type MorphingPopoverProps = {
  children: ReactNode;
  transition?: Transition;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  variants?: Variants;
  className?: string;
} & ComponentProps<"div">;

function MorphingPopover({
  children,
  transition = TRANSITION,
  defaultOpen,
  open,
  onOpenChange,
  variants,
  className,
  ...props
}: MorphingPopoverProps) {
  const popoverLogic = usePopoverLogic({ defaultOpen, open, onOpenChange });

  return (
    <MorphingPopoverContext.Provider value={{ ...popoverLogic, variants }}>
      {/* "user": no movement for people who turned on Reduce Motion. */}
      <MotionConfig transition={transition} reducedMotion="user">
        <div className={cn("relative flex items-center justify-center", className)} {...props}>
          {children}
        </div>
      </MotionConfig>
    </MorphingPopoverContext.Provider>
  );
}

export type MorphingPopoverTriggerProps = {
  children: ReactNode;
  className?: string;
} & ComponentProps<typeof motion.button>;

// The original's `asChild` option is left out: it built a new component on
// every render (which resets animations), and nothing here needs it.
function MorphingPopoverTrigger({ children, className, style, onClick, ...props }: MorphingPopoverTriggerProps) {
  const context = useContext(MorphingPopoverContext);
  if (!context) throw new Error("MorphingPopoverTrigger must be used within MorphingPopover");
  const { isOpen, open, uniqueId } = context;

  return (
    <motion.button
      type="button"
      {...props}
      id={`popover-trigger-${uniqueId}`}
      // Only one element owns the shared id at a time (this button while closed,
      // the panel while open), so it morphs instead of cross-fading two copies.
      layoutId={isOpen ? undefined : `popover-${uniqueId}`}
      layoutCrossfade={false}
      onClick={(event) => {
        onClick?.(event);
        open();
      }}
      // A CSS transition on transforms would fight the animation; colours may still ease.
      className={cn(className, "transition-colors")}
      // Corners set here (not only as a class) so they stay round while it morphs.
      style={{ borderRadius: 26, ...style, opacity: isOpen ? 0 : 1 }}
      tabIndex={isOpen ? -1 : undefined}
      aria-expanded={isOpen}
      aria-controls={`popover-content-${uniqueId}`}
    >
      {/* `layout` keeps the label its real size while the button changes shape. */}
      <motion.span layout className="inline-flex items-center gap-2">
        {children}
      </motion.span>
    </motion.button>
  );
}

export type MorphingPopoverContentProps = {
  children: ReactNode;
  className?: string;
} & ComponentProps<typeof motion.div>;

function MorphingPopoverContent({ children, className, ...props }: MorphingPopoverContentProps) {
  const context = useContext(MorphingPopoverContext);
  if (!context) throw new Error("MorphingPopoverContent must be used within MorphingPopover");

  const ref = useRef<HTMLDivElement>(null);
  const { isOpen, close, uniqueId } = context;
  useClickOutside(ref, () => {
    if (isOpen) close();
  });

  // Escape closes it, and focus goes back to the button that opened it.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (!isOpen) {
      if (!wasOpen.current) return;
      wasOpen.current = false;
      // Wait for the button to finish morphing back, or its focus ring is drawn stretched.
      const timer = setTimeout(() => document.getElementById(`popover-trigger-${uniqueId}`)?.focus(), 320);
      return () => clearTimeout(timer);
    }
    wasOpen.current = true;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close, uniqueId]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          {...props}
          ref={ref}
          layoutId={`popover-${uniqueId}`}
          layoutCrossfade={false}
          style={{ borderRadius: 16, ...props.style }}
          id={`popover-content-${uniqueId}`}
          role="dialog"
          className={cn(
            "absolute overflow-hidden rounded-2xl border border-neutral-200 bg-white p-2 text-neutral-950 shadow-[0_0_0_1px_rgb(23_23_23/0.04),0_16px_40px_-16px_rgb(23_23_23/0.25)]",
            className,
          )}
          // Custom variants get their own enter and exit. Without them the panel
          // leaves at once, so the button morphs back alone (no faded copy).
          {...(context.variants
            ? { initial: "initial", animate: "animate", exit: "exit", variants: context.variants }
            : {})}
        >
          {/* Keeps the content its real size while the panel grows (no squashed
              text), and fades it in once there's room for it. */}
          <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.15, delay: 0.08 } }}>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export { MorphingPopover, MorphingPopoverContent, MorphingPopoverTrigger };
