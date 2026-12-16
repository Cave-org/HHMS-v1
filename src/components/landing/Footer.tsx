import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import Logo from "./Logo";
import BackToTop from "./BackToTop";

const columns = [
  {
    heading: "Stay",
    links: [
      { label: "Rooms", href: "/#rooms" },
      { label: "How it works", href: "/#how" },
    ],
  },
  {
    heading: "Life",
    links: [
      { label: "Stories", href: "/#stories" },
      { label: "Log in", href: "/login" },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "FAQs", href: "/#faq" },
      { label: "Contact", href: "/#contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="px-3 pb-3 pt-6 sm:px-4 sm:pb-4">
      <div className="relative isolate overflow-hidden rounded-3xl bg-brand-deep text-white sm:rounded-[28px]">
        {/* Soft light in the corners */}
        <div
          aria-hidden="true"
          className="absolute -right-40 -top-40 -z-10 h-[520px] w-[520px] rounded-full bg-brand/60 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-48 -left-32 -z-10 h-[420px] w-[420px] rounded-full bg-cornflower/20 blur-[120px]"
        />

        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          {/* Closing call to action */}
          <div className="grid gap-10 pb-16 pt-16 sm:pt-20 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
            <div>
              <p className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-white/85 backdrop-blur">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Rooms open for next semester
              </p>
              <h2 className="mt-7 max-w-2xl font-serif text-4xl leading-[1.08] sm:text-6xl font-semibold tracking-[-0.04em]">
                We keep the lights on.{" "}
                <span className="text-white/45">You focus on the degree.</span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link
                href="/#rooms"
                className="rounded-full bg-white px-7 py-4 text-sm font-medium text-brand-deep shadow-[0_6px_14px_-8px_rgba(0,0,0,0.35)] transition-transform hover:-translate-y-0.5"
              >
                Book a room
              </Link>
              <Link
                href="/#faq"
                className="rounded-full border border-white/25 px-7 py-4 text-sm font-medium text-white transition-colors hover:border-white/60 hover:bg-white/5"
              >
                Read the FAQs
              </Link>
            </div>
          </div>

          {/* Links and contact */}
          <div className="grid gap-12 border-t border-white/10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div id="contact" className="scroll-mt-24">
              <Logo light />
              <ul className="mt-6 space-y-3 text-sm text-white/70">
                <li className="flex items-center gap-3">
                  <MapPin size={16} className="shrink-0 text-white/50" aria-hidden="true" />
                  Student hostel, Accra, Ghana
                </li>
                <li className="flex items-center gap-3">
                  <Phone size={16} className="shrink-0 text-white/50" aria-hidden="true" />
                  {/* Placeholder: add the hostel office number */}
                  <a href="tel:+233000000000" className="transition-colors hover:text-white">
                    +233 00 000 0000
                  </a>
                </li>
              </ul>
            </div>

            {columns.map((c) => (
              <nav key={c.heading} aria-label={c.heading}>
                <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-white/45">
                  {c.heading}
                </h3>
                <ul className="mt-5 space-y-3">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="group inline-flex items-center text-lg text-white/90 transition-colors hover:text-white"
                      >
                        <span className="h-px w-0 bg-white transition-all duration-300 group-hover:mr-2 group-hover:w-4" />
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          {/* Bottom bar */}
          <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Harmony Hostel Management System. Built by the Cave-org team.</p>
            <BackToTop />
          </div>
        </div>

        {/* Giant wordmark */}
        <p
          aria-hidden="true"
          className="pointer-events-none -mb-[3.5vw] -mt-2 select-none bg-linear-to-b from-white/20 to-white/0 bg-clip-text text-center font-serif text-[21vw] leading-[0.8] text-transparent font-semibold tracking-[-0.04em]"
        >
          Harmony
        </p>
      </div>
    </footer>
  );
}
