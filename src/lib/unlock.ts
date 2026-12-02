"use client";

import { PLANS, type PlanId } from "@/lib/plans";

// Device-only unlocks, used ONLY in local development when Supabase accounts
// aren't configured. In production, access lives on the user's account.
const KEY = "photofit.unlock.v2";

type Unlock = { credits: number; passUntil: number };

function read(): Unlock {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const v = JSON.parse(raw) as Partial<Unlock>;
      return { credits: Number(v.credits) || 0, passUntil: Number(v.passUntil) || 0 };
    }
  } catch {
    // storage blocked
  }
  return { credits: 0, passUntil: 0 };
}

function write(v: Unlock) {
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    // ignore
  }
}

export function getUnlock() {
  const v = read();
  const passActive = v.passUntil > Date.now();
  return { ...v, passActive, canDownload: passActive || v.credits > 0 };
}

export function grant(plan: PlanId) {
  const v = read();
  if (plan === "daypass") v.passUntil = Math.max(Date.now(), v.passUntil) + PLANS.daypass.validHours * 3600 * 1000;
  else v.credits += PLANS.single.downloads;
  write(v);
}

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
