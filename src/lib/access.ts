"use client";

import { useCallback, useEffect, useState } from "react";
import { consume as consumeLocal, getUnlock } from "@/lib/unlock";

// What the current visitor can do. With accounts set up, this comes from the
// server (and works on every device the user signs in on). In local
// development without Supabase, it falls back to a device-only unlock.

export type Access = {
  mode: "accounts" | "local" | "off";
  signedIn: boolean;
  email?: string;
  credits: number;
  passUntil: string | null;
  aiCredits: number;
  canDownload: boolean;
};

const EVENT = "photofit-access";

const EMPTY: Access = { mode: "off", signedIn: false, credits: 0, passUntil: null, aiCredits: 0, canDownload: false };

export async function fetchAccess(): Promise<Access> {
  try {
    const res = await fetch("/api/me", { cache: "no-store" });
    const me = (await res.json()) as Partial<Access> & { accounts?: boolean };
    if (me.accounts) {
      return {
        mode: "accounts",
        signedIn: Boolean(me.signedIn),
        email: me.email,
        credits: me.credits ?? 0,
        passUntil: me.passUntil ?? null,
        aiCredits: me.aiCredits ?? 0,
        canDownload: Boolean(me.canDownload),
      };
    }
  } catch {
    // fall through
  }
  if (process.env.NODE_ENV === "development") {
    const u = getUnlock();
    return {
      mode: "local",
      signedIn: false,
      credits: u.credits,
      passUntil: u.passActive ? new Date(u.passUntil).toISOString() : null,
      aiCredits: u.canDownload ? 99 : 0,
      canDownload: u.canDownload,
    };
  }
  return EMPTY;
}

/** Tell every component to re-read access (after paying, downloading or an AI edit). */
export function notifyAccessChanged() {
  window.dispatchEvent(new Event(EVENT));
}

export function useAccess() {
  const [access, setAccess] = useState<Access>(EMPTY);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    const a = await fetchAccess();
    setAccess(a);
    setLoaded(true);
    return a;
  }, []);

  useEffect(() => {
    let alive = true;
    const run = () => {
      fetchAccess().then((a) => {
        if (alive) {
          setAccess(a);
          setLoaded(true);
        }
      });
    };
    run();
    window.addEventListener(EVENT, run);
    window.addEventListener("focus", run);
    return () => {
      alive = false;
      window.removeEventListener(EVENT, run);
      window.removeEventListener("focus", run);
    };
  }, []);

  return { access, loaded, refresh };
}

/** Use one paid download. Returns false if none are left. */
export async function consumeDownload(access: Access): Promise<boolean> {
  if (access.mode === "local") {
    const ok = consumeLocal();
    notifyAccessChanged();
    return ok;
  }
  if (access.mode !== "accounts" || !access.signedIn) return false;
  const res = await fetch("/api/download", { method: "POST" });
  notifyAccessChanged();
  return res.ok;
}
