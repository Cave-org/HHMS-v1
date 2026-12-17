import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import { LoginFormSkeleton } from "@/components/ui/Skeleton";
import ResetPasswordForm from "./ResetPasswordForm";

export const metadata: Metadata = {
  title: "Choose a new password | Harmony",
  // Reset links carry a secret token: keep these pages out of search engines.
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Choose a new password"
      description="Use at least 8 characters, with a letter and a number."
      footer={
        <>
          Link not working?{" "}
          <Link href="/forgot-password" className="font-medium text-brand underline-offset-4 hover:underline">
            Get a new one
          </Link>
        </>
      }
    >
      <Suspense fallback={<LoginFormSkeleton />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
