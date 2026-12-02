"use client";

import { AlertTriangle, CheckCircle2, Info, Loader2, XCircle } from "lucide-react";
import type { Check } from "@/lib/checks";

const ICON = {
  pass: <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />,
  warn: <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />,
  fail: <XCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />,
};

export function Checklist({
  checks,
  loading,
  reminders,
  fieldName,
}: {
  checks: Check[] | null;
  loading: boolean;
  reminders: string[];
  fieldName: string;
}) {
  const fails = checks?.filter((c) => c.status === "fail").length ?? 0;
  const warns = checks?.filter((c) => c.status === "warn").length ?? 0;
  const ready = checks && fails === 0 && warns === 0;

  return (
    <section aria-live="polite" aria-busy={loading} className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold">Requirement check · {fieldName}</h3>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-slate-400" aria-label="Checking" />
        ) : checks ? (
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              ready ? "bg-brand-100 text-brand-800" : fails ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"
            }`}
          >
            {ready ? "Ready to upload" : fails ? `${fails} to fix` : `${warns} to review`}
          </span>
        ) : null}
      </div>
      {checks ? (
        <ul className="space-y-2">
          {checks.map((c) => (
            <li key={c.id} className="flex gap-2 text-sm">
              {ICON[c.status]}
              <span>
                <span className="sr-only">{c.status === "pass" ? "Passed: " : c.status === "warn" ? "Check: " : "Fix: "}</span>
                <span className="font-semibold">{c.label}</span>
                <span className="text-slate-600"> · {c.detail}</span>
              </span>
            </li>
          ))}
          {reminders.map((r) => (
            <li key={r} className="flex gap-2 text-sm text-slate-600">
              <Info className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span>
                <span className="font-semibold text-slate-800">Check yourself:</span> {r}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">Upload a photo and we&apos;ll check it against the requirements.</p>
      )}
    </section>
  );
}
