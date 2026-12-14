import Link from "next/link";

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
    <footer className="border-t border-line bg-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Closing call to action */}
        <div className="flex flex-col gap-8 border-b border-line py-20 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-lg font-serif text-4xl leading-tight text-ink sm:text-5xl">
            We keep the lights on.{" "}
            <span className="text-faded">You focus on the degree.</span>
          </p>
          <Link
            href="/#rooms"
            className="self-start rounded-full bg-brand px-6 py-3.5 text-sm font-medium text-white shadow-[0_10px_24px_-12px_rgba(31,79,209,0.9)] transition-colors hover:bg-brand-deep sm:self-auto"
          >
            Book a room
          </Link>
        </div>

        <div className="grid gap-10 py-14 sm:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div id="contact">
            <p className="font-serif text-xl text-ink">Harmony</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Student hostel, Kumasi.
              <br />
              {/* Placeholder: add the hostel office number */}
              +233 00 000 0000
            </p>
          </div>
          {columns.map((c) => (
            <div key={c.heading}>
              <h3 className="text-sm text-muted">{c.heading}</h3>
              <ul className="mt-3 space-y-2">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="font-serif text-lg text-ink transition-colors hover:text-brand">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="pb-10 text-xs text-muted">
          © 2026 Harmony Hostel Management System
        </p>
      </div>
    </footer>
  );
}
