"use client";

import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="rounded-full bg-foreground px-5 py-3 text-background"
    >
      Sign out
    </button>
  );
}
