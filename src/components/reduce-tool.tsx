"use client";

import { DownloadSimple, ImageSquare, UploadSimple } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState } from "react";
import { OUTPUT_FORMATS, downloadBlob, encodeToKB, extensionFor, type OutputFormat } from "@/lib/photo";

type Result = { blob: Blob; url: string; width: number; height: number; ext: string };

const PRESET_KB = [20, 50, 100, 200, 500];

/** Free tool: reduce any image to a KB limit, optionally resize, and change the format. */
export function ReduceTool({ defaultKB, defaultFormat }: { defaultKB: number; defaultFormat: OutputFormat }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [kb, setKb] = useState(defaultKB);
  const [maxWidth, setMaxWidth] = useState<number | "">("");
  const [format, setFormat] = useState<OutputFormat>(defaultFormat);
  const [result, setResult] = useState<Result | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  function pick(f: File | undefined) {
    if (!f) return;
    setError("");
    if (!f.type.startsWith("image/") && !/\.(heic|heif)$/i.test(f.name)) return setError("Please choose an image file.");
    const url = URL.createObjectURL(f);
    const el = new Image();
    el.onload = () => {
      setFile(f);
      setImg(el);
    };
    el.onerror = () => setError("Your browser couldn't open this image. Try a JPG or PNG, or take a screenshot of it.");
    el.src = url;
  }

  useEffect(() => {
    if (!img || !kb || kb < 1) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      setStatus("Reducing…");
      let w = img.naturalWidth;
      let h = img.naturalHeight;
      if (maxWidth && maxWidth > 0 && w > maxWidth) {
        h = Math.round((h * maxWidth) / w);
        w = maxWidth;
      }
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d")!;
      if (format !== "png" && format !== "webp") {
        ctx.fillStyle = "#ffffff"; // JPG has no transparency
        ctx.fillRect(0, 0, w, h);
      }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, w, h);
      const out = await encodeToKB(c, kb, format);
      if (cancelled) return;
      setResult((old) => {
        if (old) URL.revokeObjectURL(old.url);
        return { blob: out.blob, url: URL.createObjectURL(out.blob), width: out.width, height: out.height, ext: extensionFor(format, out.blob) };
      });
      setStatus(`Done: ${(out.blob.size / 1024).toFixed(1)}KB, ${out.width}×${out.height}px.`);
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [img, kb, maxWidth, format]);

  const baseName = file?.name.replace(/\.[^.]+$/, "") || "image";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div>
          <input
            ref={inputRef}
            id={`${id}-file`}
            type="file"
            accept="image/*,.heic,.heif"
            className="sr-only"
            onChange={(e) => pick(e.target.files?.[0])}
          />
          <label
            htmlFor={`${id}-file`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pick(e.dataTransfer.files?.[0]);
            }}
            className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-4 py-8 text-center hover:border-brand-500 focus-within:border-brand-600"
          >
            <UploadSimple size={28} className="text-brand-700" aria-hidden="true" />
            <span className="text-sm font-semibold text-slate-900">{file ? "Choose another image" : "Choose an image"}</span>
            <span className="text-xs text-slate-500">
              {file ? `${file.name} · ${(file.size / 1024).toFixed(0)}KB` : "JPG, PNG, WEBP or iPhone photo. Or drag it here."}
            </span>
          </label>
        </div>

        <div>
          <label htmlFor={`${id}-kb`} className="block text-sm font-semibold text-slate-900">
            Maximum file size (KB)
          </label>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Quick KB limits">
            {PRESET_KB.map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={kb === v}
                onClick={() => setKb(v)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${kb === v ? "border-brand-700 bg-brand-50 text-brand-900" : "border-slate-300 text-slate-700 hover:bg-slate-50"}`}
              >
                {v}KB
              </button>
            ))}
          </div>
          <input
            id={`${id}-kb`}
            type="number"
            min={5}
            max={5000}
            inputMode="numeric"
            value={kb}
            onChange={(e) => setKb(Math.max(0, Number(e.target.value)))}
            className="mt-2 w-32 rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
          />
        </div>

        <div>
          <label htmlFor={`${id}-w`} className="block text-sm font-semibold text-slate-900">
            Maximum width in pixels <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id={`${id}-w`}
            type="number"
            min={50}
            max={8000}
            inputMode="numeric"
            placeholder="Keep original"
            value={maxWidth}
            onChange={(e) => setMaxWidth(e.target.value ? Number(e.target.value) : "")}
            className="mt-2 w-40 rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
          />
        </div>

        <fieldset>
          <legend className="text-sm font-semibold text-slate-900">File type</legend>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {OUTPUT_FORMATS.map((f) => (
              <label
                key={f.id}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-200 ${format === f.id ? "border-brand-700 bg-brand-50" : "border-slate-300 hover:bg-slate-50"}`}
              >
                <input type="radio" name={`${id}-fmt`} value={f.id} checked={format === f.id} onChange={() => setFormat(f.id)} className="sr-only" />
                <span className="block font-semibold text-slate-900">{f.label}</span>
                <span className="block text-xs text-slate-500">{f.note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {error ? (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-slate-900">Result</h2>
        <div className="mt-3 flex min-h-64 items-center justify-center rounded-lg bg-slate-100">
          {result ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={result.url} alt="Reduced image preview" className="max-h-96 max-w-full object-contain" />
          ) : (
            <ImageSquare size={48} className="text-slate-400" aria-hidden="true" />
          )}
        </div>
        <p aria-live="polite" className="mt-3 min-h-5 text-sm text-slate-600">
          {status}
        </p>
        <button
          type="button"
          disabled={!result}
          onClick={() => result && downloadBlob(result.blob, `${baseName}-${kb}kb.${result.ext}`)}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-800 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <DownloadSimple size={18} aria-hidden="true" /> Download
        </button>
        <p className="mt-3 text-xs text-slate-500">Free, no watermark. Your image is processed on your device and never uploaded.</p>
      </div>
    </div>
  );
}
