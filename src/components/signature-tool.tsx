"use client";

import { Download, ImagePlus, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cleanSignature, downloadBlob, encodeToKB } from "@/lib/photo";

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
      const enc = await encodeToKB(canvas, size.maxKB);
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
  }, [file, threshold, ink, size.width, size.height, size.maxKB]);

  useEffect(() => {
    const t = setTimeout(run, 200);
    return () => clearTimeout(t);
  }, [run]);

  return (
    <div className="grid gap-6 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:grid-cols-2">
      <div>
        <div className="relative flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
          {out ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={out.url} alt="Cleaned signature" className="max-h-56 max-w-full border border-slate-200 bg-white" />
          ) : (
            <p className="text-center text-sm text-slate-500">
              Sign on clean white paper with a dark pen, take a photo, and upload it here.
            </p>
          )}
          {busy ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white/60">
              <Loader2 className="h-7 w-7 animate-spin text-emerald-700" aria-label="Processing" />
            </div>
          ) : null}
        </div>
        {out ? (
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold">
              {out.w}×{out.h}px
            </span>
            <span className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800">
              {out.kb.toFixed(1)}KB
            </span>
          </div>
        ) : null}
        {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      </div>

      <div className="space-y-5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3.5 text-sm font-bold text-white hover:bg-emerald-800"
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
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal"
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
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-normal"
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
            className="mt-2 w-full accent-emerald-700"
          />
          <span className="text-xs font-normal text-slate-500">
            Move right if parts of your signature are missing; left if you see grey smudges.
          </span>
        </label>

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
                  ink === hex ? "border-emerald-700 bg-emerald-50" : "border-slate-300"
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
          onClick={() => out && downloadBlob(out.blob, `signature-${out.w}x${out.h}.jpg`)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-4 text-base font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-5 w-5" aria-hidden="true" /> Download free
        </button>
      </div>
    </div>
  );
}
