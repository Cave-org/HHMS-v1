import { Plus } from "lucide-react";

// Answers describe how Harmony works. Check them against the hostel's actual rules before launch.
const faqs = [
  {
    q: "Can I pay in parts?",
    a: "Yes. Make a first payment to hold your bed, then pay the rest before the deadline the hostel office sets. Your balance is always visible in your account.",
  },
  {
    q: "Which payment methods can I use?",
    a: "MTN MoMo, Telecel Cash, AT Money or a bank card. You get a receipt by SMS and email as soon as a payment goes through.",
  },
  {
    q: "What do I need to book a room?",
    a: "Your student ID, phone number and an emergency contact. Booking takes a few minutes.",
  },
  {
    q: "Can I see a room before I book?",
    a: "Every room shows its photos, type, what's included and price. If you'd like to visit in person, contact the hostel office to arrange a time.",
  },
  {
    q: "How do I report something that needs fixing?",
    a: "Log in, open Requests and describe the problem, with a photo if you can. You'll see when it's received, who it's assigned to and when it's fixed.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div>
          <h2 className="font-serif text-3xl text-ink sm:text-4xl font-semibold tracking-[-0.04em]">
            Questions students ask
          </h2>
          <p className="mt-3 max-w-sm text-muted">
            Can&apos;t find your answer? The hostel office is happy to help.
          </p>
          <a
            href="#contact"
            className="mt-6 inline-block rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
          >
            Contact the hostel office
          </a>
        </div>

        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-1">
              <summary className="flex cursor-pointer items-center justify-between gap-6 rounded-lg py-5 text-left text-base font-medium text-ink sm:text-lg">
                {f.q}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mist text-brand transition-transform duration-300 group-open:rotate-45">
                  <Plus size={16} aria-hidden="true" />
                </span>
              </summary>
              <p className="animate-fade max-w-xl pb-6 pr-12 leading-relaxed text-muted">
                {f.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
