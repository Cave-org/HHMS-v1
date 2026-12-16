import Image from "next/image";
import { Check, Smartphone, Wallet, Wrench } from "lucide-react";
import SearchBar from "./SearchBar";
import heroPhoto from "../../../public/images/hero-campus.jpg";

const reassurances = [
  { icon: Smartphone, text: "Pay with MoMo or card" },
  { icon: Wallet, text: "Pay in parts" },
  { icon: Wrench, text: "Track every repair" },
];

export default function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-14 sm:px-8 sm:pt-20">
      <div className="text-center">
        <p className="animate-rise text-sm text-muted">
          Student accommodation in Accra, Ghana
        </p>
        <h1
          className="animate-rise mx-auto mt-5 max-w-3xl font-serif text-[2.75rem] leading-[1.06] text-ink sm:text-7xl font-semibold tracking-[-0.04em]"
          style={{ animationDelay: "60ms" }}
        >
          A room that feels <span className="text-faded">like home,</span>{" "}
          booked in minutes.
        </h1>
        <p
          className="animate-rise mx-auto mt-6 max-w-md text-base leading-relaxed text-muted sm:text-lg"
          style={{ animationDelay: "120ms" }}
        >
          Browse real rooms, pay with Mobile Money and get repairs sorted, all
          from your phone.
        </p>
      </div>

      <div className="animate-rise" style={{ animationDelay: "180ms" }}>
        <SearchBar />
        <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
          {reassurances.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <Icon size={15} className="text-brand" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </div>

      <div
        className="animate-rise relative mt-12 h-[380px] overflow-hidden rounded-[28px] bg-sky sm:h-[520px] lg:h-[600px]"
        style={{ animationDelay: "260ms" }}
      >
        <Image
          src={heroPhoto}
          placeholder="blur"
          alt="Five students laughing together as they walk across campus with their books"
          fill
          priority
          sizes="(min-width: 1280px) 1216px, 100vw"
          className="object-cover object-[50%_28%]"
        />

        {/* Sample activity chips: replace with live data later */}
        <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-full bg-white/95 py-2.5 pl-2.5 pr-5 shadow-[0_0_0_1px_rgb(23_23_23/0.05),0_8px_24px_-12px_rgb(0_0_0/0.18)] backdrop-blur sm:bottom-6 sm:left-6">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ok/15 text-ok">
            <Check size={16} strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-medium text-ink">
              Room A-204 booked
            </span>
            <span className="block text-xs text-muted">
              Paid GH₵ 2,100 with MTN MoMo
            </span>
          </span>
        </div>
        <div className="absolute bottom-6 right-6 hidden rounded-full bg-white/95 px-4 py-2.5 text-sm font-medium text-ink shadow-[0_0_0_1px_rgb(23_23_23/0.05),0_8px_24px_-12px_rgb(0_0_0/0.18)] backdrop-blur sm:block">
          1,200+ students call it home
        </div>
      </div>
    </section>
  );
}
