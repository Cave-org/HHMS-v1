"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Remote photo with a graceful fallback: if the image fails to load,
 * it hides itself so whatever is behind it (a gradient or illustration) shows.
 * It fades in once loaded, so photos never pop in abruptly.
 *
 * See unsplash.ts for where the photos come from.
 */
export default function Photo({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [state, setState] = useState<"loading" | "loaded" | "failed">("loading");

  // The image may finish (or fail) before React attaches its handlers
  useEffect(() => {
    const img = ref.current;
    if (!img || !img.complete) return;
    setState(img.naturalWidth > 0 ? "loaded" : "failed");
  }, [src]);

  if (state === "failed") return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={() => setState("loaded")}
      onError={() => setState("failed")}
      className={`${className} transition-opacity duration-500 ${
        state === "loaded" ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
