import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import { LoginFormSkeleton } from "@/components/ui/Skeleton";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Log in | Harmony",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back."
      description="Log in to manage your stay, payments and requests."
      footer={
        <>
          New here?{" "}
          <Link href="/signup" className="font-medium text-brand underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={<LoginFormSkeleton />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
