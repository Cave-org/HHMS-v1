import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/landing/Logo";
import loginPhoto from "../../../public/images/login-student.jpg";
import BackHomeLink from "@/components/nav/BackHomeLink";
import LoginForm from "./LoginForm";
import { LoginFormSkeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Log in | Harmony",
};

export default function LoginPage() {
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

        <div className="animate-rise mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-14">
          <h1 className="font-serif text-4xl text-ink font-semibold tracking-[-0.04em]">Welcome back.</h1>
          <p className="mt-2 text-muted">
            Log in to manage your stay, payments and requests.
          </p>

          <Suspense fallback={<LoginFormSkeleton />}>
            <LoginForm />
          </Suspense>

          <p className="mt-10 text-center text-sm text-muted">
            New here?{" "}
            <Link
              href="/signup"
              className="font-medium text-brand underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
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
            {/* Placeholder quote: replace with a real resident's words */}
            <p className="font-serif text-2xl leading-snug text-ink font-medium tracking-[-0.02em]">
              &ldquo;Booking took five minutes and I paid with MoMo.&rdquo;
            </p>
            <p className="mt-3 text-sm text-muted">Resident name, Room B-112</p>
          </div>
        </div>
      </div>
    </div>
  );
}
