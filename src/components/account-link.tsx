"use client";

import { SignIn, UserCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { useAccess } from "@/lib/access";

/** Header link: "Sign in" or "Account", depending on the session. */
export function AccountLink() {
  const { access, loaded } = useAccess();
  if (!loaded || access.mode !== "accounts") return null;
  const signedIn = access.signedIn;
  return (
    <Link
      href={signedIn ? "/account" : "/login"}
      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-slate-600 hover:bg-brand-50 hover:text-brand-900 sm:px-3"
    >
      {signedIn ? <UserCircle size={18} aria-hidden="true" /> : <SignIn size={18} aria-hidden="true" />}
      <span className="hidden sm:inline">{signedIn ? "Account" : "Sign in"}</span>
      <span className="sr-only sm:hidden">{signedIn ? "Account" : "Sign in"}</span>
    </Link>
  );
}
