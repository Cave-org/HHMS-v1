import Link from "next/link";
import Logo from "@/components/landing/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
      <Link href="/" aria-label="Harmony home" className="rounded-lg">
        <Logo />
      </Link>
      <p className="mt-12 text-sm font-medium text-brand">Page not found</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
        This page doesn&apos;t exist
      </h1>
      <p className="mt-3 max-w-md text-muted">The link may be wrong, or the page has moved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors hover:bg-brand-deep"
        >
          Go to the home page
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
        >
          Open your dashboard
        </Link>
      </div>
    </main>
  );
}
