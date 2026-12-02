"use client";

import { BadgeCheck, Download, ImagePlus, Loader2, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { OUTPUT_FORMATS, cleanSignature, downloadBlob, encodeToKB, extensionFor, type OutputFormat } from "@/lib/photo";

const SIZES = [
  { id: "300x100", label: "300×100px · 20KB (common portal size)", width: 300, height: 100, maxKB: 20 },
  { id: "600x200", label: "600×200px · 50KB (sharper)", width: 600, height: 200, maxKB: 50 },
  { id: "custom", label: "Custom size", width: 300, height: 100, maxKB: 20 },
];

export function SignatureTool() {
  const [file, setFile] = useState<File | null>(null);
  const [sizeId, setSizeId] = useState(SIZES[0].id);
  const [custom, setCustom] = useState({ width: 300, height: 100, maxKB: 20 });
  const [threshold, setThreshold] = useState(140);
  const [ink, setInk] = useState("#111111");
  const [format, setFormat] = useState<OutputFormat>("jpg");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [out, setOut] = useState<{ url: string; blob: Blob; kb: number; w: number; h: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const size = sizeId === "custom" ? custom : SIZES.find((s) => s.id === sizeId)!;

  const run = useCallback(async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const canvas = await cleanSignature(file, { threshold, width: size.width, height: size.height, ink });
      const enc = await encodeToKB(canvas, size.maxKB, format);
      setOut((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return { url: URL.createObjectURL(enc.blob), blob: enc.blob, kb: enc.blob.size / 1024, w: enc.width, h: enc.height };
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't process that image.");
      setOut(null);
    } finally {
      setBusy(false);
    }
  }, [file, threshold, ink, size.width, size.height, size.maxKB, format]);

  useEffect(() => {
    const t = setTimeout(run, 200);
    return () => clearTimeout(t);
  }, [run]);

  return (
    <div className="rounded-xl border border-brand-100/80 bg-white p-3 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#f7faf7] px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-800 text-white">
            <BadgeCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">Your signature workspace</p>
            <p className="mt-0.5 text-xs font-medium text-slate-500">Clean it up and make it portal-ready</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-white px-3 py-1.5 text-xs font-bold text-brand-900">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Free · processed on your device
        </span>
      </div>
      <div className="grid gap-6 rounded-xl border border-slate-100 bg-white p-2 sm:p-3 lg:grid-cols-2">
      <div className="p-1 sm:p-2">
        <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-lg border border-slate-100 bg-[repeating-conic-gradient(#eff5f1_0%_25%,#fff_0%_50%)] bg-[length:24px_24px] p-4">
          {out ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={out.url} alt="Cleaned signature" className="max-h-56 max-w-full rounded-lg border border-slate-200 bg-white" />
          ) : (
            <div className="max-w-xs text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-white text-brand-800">
                <ImagePlus className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="font-semibold text-slate-900">Your clean signature starts here</p>
              <p className="mt-1.5 text-sm leading-6 text-slate-500">Sign on white paper with a dark pen, then upload a photo.</p>
            </div>
          )}
          {busy ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white/60">
              <Loader2 className="h-7 w-7 animate-spin text-brand-700" aria-hidden="true" />
              <span className="sr-only">Processing your signature…</span>
            </div>
          ) : null}
        </div>
        {out ? (
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold">
              {out.w}×{out.h}px
            </span>
            <span className="rounded-full bg-brand-100 px-3 py-1 font-semibold text-brand-800">
              {out.kb.toFixed(1)}KB
            </span>
          </div>
        ) : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        ) : (
          <p aria-live="polite" className="sr-only">
            {out ? `Signature ready: ${out.w}×${out.h}px, ${out.kb.toFixed(1)}KB.` : ""}
          </p>
        )}
      </div>

      <div className="space-y-5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-800 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-brand-900"
        >
          <ImagePlus className="h-4 w-4" aria-hidden="true" /> {file ? "Change signature photo" : "Upload signature photo"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />

        <label className="block text-sm font-semibold">
          Output size
          <select
            value={sizeId}
            onChange={(e) => setSizeId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal"
          >
            {SIZES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        {sizeId === "custom" ? (
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["width", "Width (px)"],
                ["height", "Height (px)"],
                ["maxKB", "Max KB"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="block text-xs font-semibold">
                {label}
                <input
                  type="number"
                  inputMode="numeric"
                  value={custom[k]}
                  onChange={(e) => setCustom({ ...custom, [k]: Math.max(1, Number(e.target.value) || 0) })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal"
                />
              </label>
            ))}
          </div>
        ) : null}

        <label className="block text-sm font-semibold">
          Ink strength
          <input
            type="range"
            min={60}
            max={220}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="mt-2 w-full accent-brand-700"
          />
          <span className="text-xs font-normal text-slate-500">
            Move right if parts of your signature are missing; left if you see grey smudges.
          </span>
        </label>

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">File type</legend>
          <div className="grid grid-cols-4 gap-2">
            {OUTPUT_FORMATS.map((f) => (
              <label
                key={f.id}
                className={`cursor-pointer rounded-lg border px-2 py-2 text-center text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-200 ${
                  format === f.id ? "border-brand-700 bg-brand-50 font-semibold text-brand-900" : "border-slate-300 hover:border-slate-400"
                }`}
              >
                <input
                  type="radio"
                  name="signature-file-type"
                  value={f.id}
                  checked={format === f.id}
                  onChange={() => setFormat(f.id)}
                  className="sr-only"
                />
                .{f.label.toLowerCase()}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Ink colour</legend>
          <div className="flex gap-2">
            {[
              ["#111111", "Black"],
              ["#123C9C", "Blue"],
            ].map(([hex, label]) => (
              <button
                key={hex}
                type="button"
                onClick={() => setInk(hex)}
                aria-pressed={ink === hex}
                className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold ${
                  ink === hex ? "border-brand-700 bg-brand-50" : "border-slate-300"
                }`}
              >
                <span className="h-4 w-4 rounded-full" style={{ background: hex }} />
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          disabled={!out || busy}
          onClick={() => out && downloadBlob(out.blob, `signature-${out.w}x${out.h}.${extensionFor(format, out.blob)}`)}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-4 text-base font-bold text-white transition hover:bg-brand-950 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-5 w-5" aria-hidden="true" /> Download free
        </button>
      </div>
      </div>
    </div>
  );
}
