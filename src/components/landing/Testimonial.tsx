// PLACEHOLDER: replace the quote, name and figures below with a real resident's
// words (with their permission) and real numbers before this page goes live.

export default function Testimonial() {
  return (
    <section id="stories" className="border-t border-line bg-white">
      <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-24">
        <blockquote>
          <p className="font-serif text-2xl leading-snug text-ink sm:text-4xl font-medium tracking-[-0.04em]">
            &ldquo;I paid with MoMo from my phone at midnight, and my tap was fixed
            before my first lecture.&rdquo;
          </p>
          <footer className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-ice font-serif text-lg text-brand-deep font-semibold tracking-[-0.02em]"
              >
                R
              </span>
              <span>
                <span className="block text-sm font-medium text-ink">Resident name</span>
                <span className="block text-xs text-muted">Level 300, Room B-112</span>
              </span>
            </div>
            <dl className="flex gap-10">
              <div className="border-l border-line pl-6">
                <dt className="sr-only">Average repair time</dt>
                <dd className="font-serif text-3xl text-ink font-semibold tracking-[-0.04em]">24 hrs</dd>
                <dd className="text-xs text-muted">average repair time</dd>
              </div>
              <div className="border-l border-line pl-6">
                <dt className="sr-only">Resident rating</dt>
                <dd className="font-serif text-3xl text-ink font-semibold tracking-[-0.04em]">4.8 / 5</dd>
                <dd className="text-xs text-muted">resident rating</dd>
              </div>
            </dl>
          </footer>
        </blockquote>
      </div>
    </section>
  );
}
