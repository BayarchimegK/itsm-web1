"use client";

import { signIn } from "next-auth/react";

export default function LoginButton() {
  return (
    <button
      type="button"
      onClick={() => signIn("keycloak", { callbackUrl: "/main" })}
      className="rounded-full bg-foreground px-5 py-3 text-background"
    >
      Sign in with Keycloak
    </button>
  );
}
