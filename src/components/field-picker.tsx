"use client";

import {
  AirplaneTilt,
  Briefcase,
  CaretDown,
  Check,
  Exam,
  Flag,
  GraduationCap,
  IdentificationBadge,
  Printer,
  SlidersHorizontal,
  Student,
  type Icon,
} from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState } from "react";
import { PRESETS, type Preset } from "@/lib/presets";

const ICONS: Record<Preset["icon"], Icon> = {
  school: GraduationCap,
  exam: Exam,
  flag: Flag,
  nysc: IdentificationBadge,
  plane: AirplaneTilt,
  print: Printer,
  briefcase: Briefcase,
  student: Student,
};

export const CUSTOM = "custom";

type Option = { value: string; label: string; detail: string; Icon: Icon };

const OPTIONS: Option[] = [
  ...PRESETS.map((p) => ({
    value: p.slug,
    label: p.shortName,
    detail: p.printSheet ? "4×6 inch print sheet" : `${p.width}×${p.height}px · up to ${p.maxKB}KB`,
    Icon: ICONS[p.icon],
  })),
  { value: CUSTOM, label: "Other / custom size", detail: "Enter your portal's own rules", Icon: SlidersHorizontal },
];

/** Accessible dropdown (ARIA listbox) for choosing where the photo will be used. */
export function FieldPicker({ value, onChange }: { value: string; onChange: (slug: string) => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const selected = OPTIONS.find((o) => o.value === value) ?? OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!listRef.current?.contains(e.target as Node) && !buttonRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    listRef.current?.focus();
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  function openList() {
    setActive(Math.max(0, OPTIONS.findIndex((o) => o.value === value)));
    setOpen(true);
  }

  function choose(i: number) {
    onChange(OPTIONS[i].value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onListKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(OPTIONS.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(OPTIONS.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
      if (e.key === "Escape") buttonRef.current?.focus();
    }
  }

  return (
    <div className="relative">
      <span id={`${id}-label`} className="mb-1.5 block text-sm font-semibold text-slate-900">
        Where will you use this photo?
      </span>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openList();
          }
        }}
        className="flex w-full items-center gap-3 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-left hover:border-brand-400 focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
      >
        <selected.Icon size={22} weight="duotone" className="shrink-0 text-brand-700" aria-hidden="true" />
        <span id={`${id}-value`} className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-slate-900">{selected.label}</span>
          <span className="block truncate text-xs text-slate-500">{selected.detail}</span>
        </span>
        <CaretDown size={16} className={`shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open ? (
        <ul
          ref={listRef}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          aria-activedescendant={`${id}-opt-${active}`}
          onKeyDown={onListKey}
          className="absolute left-0 right-0 z-30 mt-1 max-h-80 overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-md focus:outline-none"
        >
          {OPTIONS.map((o, i) => {
            const isSelected = o.value === value;
            return (
              <li
                key={o.value}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(i)}
                className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 ${i === active ? "bg-brand-50" : ""}`}
              >
                <o.Icon size={22} weight="duotone" className="shrink-0 text-brand-700" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-slate-900">{o.label}</span>
                  <span className="block text-xs text-slate-500">{o.detail}</span>
                </span>
                {isSelected ? <Check size={16} weight="bold" className="text-brand-700" aria-hidden="true" /> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
