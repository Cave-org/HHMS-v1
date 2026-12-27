import { useEffect, useRef, type RefObject } from "react";

type Handler = (event: MouseEvent | TouchEvent) => void;

/**
 * Calls `handler` when the user presses outside the element in `ref`.
 * The latest handler is always used, without re-adding the listeners.
 */
export function useClickOutside<T extends HTMLElement = HTMLElement>(
  ref: RefObject<T | null>,
  handler: Handler,
  mouseEvent: "mousedown" | "mouseup" = "mousedown",
): void {
  const latest = useRef(handler);
  useEffect(() => {
    latest.current = handler;
  });

  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      const el = ref.current;
      const target = event.target;
      // Ignore presses on the element itself or anything inside it.
      if (!el || !target || el.contains(target as Node)) return;
      latest.current(event);
    };

    document.addEventListener(mouseEvent, listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener(mouseEvent, listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, mouseEvent]);
}
