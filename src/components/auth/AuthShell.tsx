import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/landing/Logo";
import BackHomeLink from "@/components/nav/BackHomeLink";
import loginPhoto from "../../../public/images/login-student.jpg";

/** Shared layout for log in, forgot password and reset password. */
export default function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 sm:px-12 sm:py-8">
        <div className="flex items-center justify-between">
          <BackHomeLink ariaLabel="Harmony home" className="rounded-lg">
            <Logo />
          </BackHomeLink>
          <BackHomeLink className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted transition-colors hover:bg-mist hover:text-ink">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to home
          </BackHomeLink>
        </div>

        <main className="animate-rise mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-14">
          <h1 className="font-serif text-4xl font-semibold tracking-[-0.04em] text-ink">{title}</h1>
          <p className="mt-2 text-muted">{description}</p>
          {children}
          {footer && <div className="mt-10 text-center text-sm text-muted">{footer}</div>}
        </main>
      </div>

      <div className="hidden p-4 lg:block">
        <div className="relative h-full overflow-hidden rounded-[28px] bg-ice">
          <Image
            src={loginPhoto}
            placeholder="blur"
            alt="Smiling student with a backpack and headphones outside a campus building"
            fill
            priority
            sizes="50vw"
            className="object-cover object-[50%_25%]"
          />
          <div className="absolute bottom-6 left-6 right-6 max-w-md rounded-3xl bg-white/90 p-6 shadow-[0_0_0_1px_rgb(23_23_23/0.05),0_8px_24px_-12px_rgb(0_0_0/0.18)] backdrop-blur">
            {/* Swap for a real resident's words (with their permission) once you have one. */}
            <p className="font-serif text-2xl font-medium leading-snug tracking-[-0.02em] text-ink">
              Book a bed, pay with MoMo and report repairs, all from your phone.
            </p>
            <p className="mt-3 text-sm text-muted">Harmony Hall, University of Ghana</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Pill input shell used by the auth forms. */
export const authField = (hasError: boolean) =>
  `flex h-11 items-center rounded-full border bg-white px-5 transition-[border-color,box-shadow] duration-200 focus-within:ring-[3px] ${
    hasError
      ? "border-danger focus-within:ring-danger/15"
      : "border-line focus-within:border-brand focus-within:ring-brand/15"
  }`;

export const authInput =
  "w-full bg-transparent text-sm text-ink outline-none placeholder:text-faded focus-visible:outline-none";

export const authSubmit =
  "flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-sm font-medium text-white shadow-[0_1px_2px_rgb(54_116_181/0.25)] transition-colors hover:bg-brand-deep disabled:cursor-wait disabled:opacity-80";
