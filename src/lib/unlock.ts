"use client";

import type { PlanId } from "@/lib/plans";

// Paid access is kept on this device only. Processing is client-side, so this
// is a convenience lock, not DRM: it keeps honest users honest at ₦300.
const KEY = "photopadi.unlock.v1";

type Unlock = { credits: number; passUntil: number; token?: string; tokenUntil?: number };

function read(): Unlock {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const v = JSON.parse(raw) as Partial<Unlock>;
      return {
        credits: Number(v.credits) || 0,
        passUntil: Number(v.passUntil) || 0,
        token: typeof v.token === "string" ? v.token : undefined,
        tokenUntil: Number(v.tokenUntil) || 0,
      };
    }
  } catch {
    // storage blocked: fall through
  }
  return { credits: 0, passUntil: 0 };
}

function write(v: Unlock) {
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event("photopadi-unlock"));
}

export function getUnlock() {
  const v = read();
  const passActive = v.passUntil > Date.now();
  return { ...v, passActive, canDownload: passActive || v.credits > 0 };
}

export function grant(plan: PlanId, token?: string | null) {
  const v = read();
  if (token) {
    v.token = token;
    v.tokenUntil = Date.now() + 24 * 60 * 60 * 1000;
  }
  if (plan === "daypass") v.passUntil = Math.max(Date.now(), v.passUntil) + 24 * 60 * 60 * 1000;
  else v.credits += 1;
  write(v);
}

/** Signed token for AI edits, if a payment in the last 24 hours issued one. */
export function aiToken() {
  const v = read();
  return v.token && (v.tokenUntil ?? 0) > Date.now() ? v.token : null;
}

/** Use one credit for a paid download (free while a day pass is active). */
export function consume() {
  const v = read();
  if (v.passUntil > Date.now()) return true;
  if (v.credits > 0) {
    v.credits -= 1;
    write(v);
    return true;
  }
  return false;
}
