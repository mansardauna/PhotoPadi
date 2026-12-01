"use client";

import { Briefcase, Flag, GraduationCap, NotebookPen, Plane, Printer, Settings2, ShieldCheck } from "lucide-react";
import { PRESETS, type Preset } from "@/lib/presets";

const ICONS: Record<Preset["icon"], typeof Flag> = {
  school: GraduationCap,
  exam: NotebookPen,
  flag: Flag,
  nysc: ShieldCheck,
  plane: Plane,
  print: Printer,
  briefcase: Briefcase,
};

export const CUSTOM = "custom";

export function FieldPicker({ value, onChange }: { value: string; onChange: (slug: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">Where will you use this photo?</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {PRESETS.map((p) => {
          const Icon = ICONS[p.icon];
          const active = value === p.slug;
          return (
            <button
              key={p.slug}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(p.slug)}
              className={`flex items-start gap-2 rounded-2xl border p-3 text-left transition ${
                active ? "border-emerald-700 bg-emerald-50 ring-1 ring-emerald-700" : "border-slate-200 hover:border-slate-400"
              }`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${active ? "text-emerald-700" : "text-slate-500"}`} aria-hidden="true" />
              <span>
                <span className="block text-sm font-bold leading-tight">{p.shortName}</span>
                <span className="mt-0.5 block text-[11px] text-slate-500">
                  {p.printSheet ? "4×6 print" : `${p.width}×${p.height} · ${p.maxKB}KB`}
                </span>
              </span>
            </button>
          );
        })}
        <button
          type="button"
          aria-pressed={value === CUSTOM}
          onClick={() => onChange(CUSTOM)}
          className={`flex items-start gap-2 rounded-2xl border p-3 text-left transition ${
            value === CUSTOM ? "border-emerald-700 bg-emerald-50 ring-1 ring-emerald-700" : "border-slate-200 hover:border-slate-400"
          }`}
        >
          <Settings2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          <span>
            <span className="block text-sm font-bold leading-tight">Other / custom</span>
            <span className="mt-0.5 block text-[11px] text-slate-500">Enter your portal&apos;s rules</span>
          </span>
        </button>
      </div>
    </fieldset>
  );
}
