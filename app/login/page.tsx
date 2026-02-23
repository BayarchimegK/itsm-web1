"use client";

import LoginButton from "@/components/login-button";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LoginPage() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/main");
    }
  }, [router, status]);

  if (status === "loading") {
    return null;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="w-full max-w-3xl rounded-2xl bg-white p-10 dark:bg-black">
        <div className="flex flex-col gap-6">
          <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
            Login
          </h1>
          <p className="text-zinc-700 dark:text-zinc-300">
            Sign in with your Keycloak account.
          </p>
          <LoginButton />
        </div>
      </main>
    </div>
  );
}
