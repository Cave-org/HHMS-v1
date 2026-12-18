import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import Logo from "@/components/landing/Logo";
import signupPhoto from "../../../public/images/signup-graduates.jpg";
import BackHomeLink from "@/components/nav/BackHomeLink";
import SignupFlow from "./SignupFlow";
import { SignupSkeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Create an account | Harmony",
};

export default function SignupPage() {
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

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <Suspense fallback={<SignupSkeleton />}>
            <SignupFlow />
          </Suspense>
        </div>
      </div>

      <div className="hidden p-4 lg:block">
        <div className="sticky top-4 h-[calc(100vh-2rem)] overflow-hidden rounded-[28px] bg-ice">
          <Image
            src={signupPhoto}
            placeholder="blur"
            alt="Two smiling graduates in black gowns and caps on campus"
            fill
            priority
            sizes="50vw"
            className="object-cover object-[50%_20%]"
          />
          <div className="absolute bottom-6 left-6 right-6 max-w-md rounded-3xl bg-white/90 p-6 shadow-[0_0_0_1px_rgb(23_23_23/0.05),0_8px_24px_-12px_rgb(0_0_0/0.18)] backdrop-blur">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky text-brand">
              <ShieldCheck size={20} aria-hidden="true" />
            </span>
            <p className="mt-4 font-serif text-2xl leading-snug text-ink font-medium tracking-[-0.02em]">
              Every resident is a verified student.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              We check each account with the hostel office before any booking, so the
              people you live with are students like you.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
