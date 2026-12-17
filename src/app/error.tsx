"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import Link from "next/link";
import { reportError } from "@/lib/monitoring";

/** Shown when a page outside the dashboard crashes. Never shows the raw error. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    reportError(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-sm font-medium text-brand">Something went wrong</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-[-0.04em] text-ink">This page didn&apos;t load</h1>
      <p className="mt-3 max-w-md text-muted">Please try again. If it keeps happening, come back in a few minutes.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={retry}
          className="inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors hover:bg-brand-deep"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
        >
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
