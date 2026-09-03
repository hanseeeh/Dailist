"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="text-sm font-medium text-stone-500 hover:text-stone-800 underline"
    >
      Keluar
    </button>
  );
}
