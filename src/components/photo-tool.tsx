"use client";

import { BadgeCheck, Camera, Download, ImagePlus, Loader2, Move, RefreshCw, ShieldCheck, ZoomIn } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AiEditor } from "@/components/ai-editor";
import { CameraCapture } from "@/components/camera-capture";
import { Checklist } from "@/components/checklist";
import { CUSTOM, FieldPicker } from "@/components/field-picker";
import { Paywall } from "@/components/paywall";
import { runChecks, type Check } from "@/lib/checks";
import {
  downloadBlob,
  encodeToKB,
  loadPhoto,
  loadPhotoFromUrl,
  OUTPUT_FORMATS,
  extensionFor,
  type OutputFormat,
  printSheet,
  renderPhoto,
  watermark,
  type Adjust,
  type LoadedPhoto,
} from "@/lib/photo";
import { BACKGROUNDS, PRESETS, findPreset, rulesFor, type Background } from "@/lib/presets";
import { consumeDownload, useAccess } from "@/lib/access";

type Result = { previewUrl: string; blob: Blob | null; kb: number | null; width: number; height: number; resized: boolean };

export function PhotoTool({ initialSlug }: { initialSlug?: string }) {
  const start = (initialSlug && findPreset(initialSlug)) || PRESETS[0];
  const [slug, setSlug] = useState(start.slug);
  const [custom, setCustom] = useState({ width: 413, height: 531, maxKB: 50 });
  const [background, setBackground] = useState<Background>(start.background);
  const [format, setFormat] = useState<OutputFormat>("jpg");
  const [adjust, setAdjust] = useState<Adjust>({ zoom: 1, offsetX: 0, offsetY: 0 });
  const [photo, setPhoto] = useState<LoadedPhoto | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "rendering" | "ready" | "error">("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const { access } = useAccess();
  const unlocked = access.canDownload;
  const [showPaywall, setShowPaywall] = useState(false);
  const [checks, setChecks] = useState<Check[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [history, setHistory] = useState<LoadedPhoto[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const cameraFallback = useCallback(() => {
    setCameraOpen(false);
    cameraRef.current?.click();
  }, []);
  const closeCamera = useCallback(() => setCameraOpen(false), []);
  const renderId = useRef(0);

  const preset = slug === CUSTOM ? null : findPreset(slug) ?? PRESETS[0];
  const spec = preset
    ? { width: preset.width, height: preset.height, maxKB: preset.maxKB, printSheet: Boolean(preset.printSheet) }
    : { ...custom, printSheet: false };
  const paidFeature = background !== "original" || spec.printSheet;
  const rules = rulesFor(preset);


  const rerender = useCallback(async () => {
    if (!photo) return;
    const id = ++renderId.current;
    setStatus("rendering");
    try {
      const bg = background === "original" ? null : BACKGROUNDS[background].hex;
      const out = await renderPhoto(photo, { width: spec.width, height: spec.height, background: bg, adjust });
      if (id !== renderId.current) return;
      const finalCanvas = spec.printSheet ? printSheet(out) : out;
      let blob: Blob | null = null;
      let kb: number | null = null;
      let resized = false;
      let width = finalCanvas.width;
      let height = finalCanvas.height;
      if (!spec.printSheet) {
        const enc = await encodeToKB(finalCanvas, spec.maxKB, format);
        blob = enc.blob;
        kb = enc.blob.size / 1024;
        resized = enc.resized;
        width = enc.width;
        height = enc.height;
      }
      if (id !== renderId.current) return;
      const locked = paidFeature && !unlocked;
      const previewUrl = (locked ? watermark(finalCanvas) : finalCanvas).toDataURL("image/jpeg", 0.9);
      setResult({ previewUrl, blob, kb, width, height, resized });
      setStatus("ready");
      setChecking(true);
      runChecks({
        canvas: out,
        rules,
        backgroundHex: bg,
        kb,
        maxKB: spec.maxKB,
        width: spec.printSheet ? out.width : width,
        height: spec.printSheet ? out.height : height,
        targetWidth: spec.width,
        targetHeight: spec.height,
      })
        .then((c) => id === renderId.current && setChecks(c))
        .catch(() => id === renderId.current && setChecks(null))
        .finally(() => id === renderId.current && setChecking(false));
    } catch (e) {
      if (id !== renderId.current) return;
      setStatus("error");
      setMessage(e instanceof Error ? e.message : "Something went wrong while processing your photo.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rules is derived from the preset slug
  }, [photo, background, adjust, spec.width, spec.height, spec.maxKB, spec.printSheet, paidFeature, slug, unlocked, format]);

  useEffect(() => {
    const t = setTimeout(rerender, 150);
    return () => clearTimeout(t);
  }, [rerender]);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setStatus("loading");
    setMessage("Finding your face… (the first time can take a few seconds)");
    setResult(null);
    setChecks(null);
    setHistory([]);
    setAdjust({ zoom: 1, offsetX: 0, offsetY: 0 });
    try {
      const p = await loadPhoto(file);
      setPhoto(p);
      setMessage(p.face ? "" : "We couldn't find a face, so we centred the photo. Use the sliders to adjust.");
    } catch (e) {
      setStatus("error");
      setMessage(e instanceof Error ? e.message : "Couldn't open that photo.");
    }
  }

  /** The current photo, cropped generously around the face, for the AI to edit. */
  function aiSource() {
    if (!photo) return null;
    const { width: W, height: H } = photo.canvas;
    const r = photo.face
      ? (() => {
          const ch = Math.min(H, (photo.face.h / 0.38) * 1.35);
          const cw = Math.min(W, ch * 0.8);
          const cx = photo.face.x + photo.face.w / 2;
          const cy = photo.face.y + photo.face.h * 0.62;
          const x = Math.max(0, Math.min(W - cw, cx - cw / 2));
          const y = Math.max(0, Math.min(H - ch, cy - ch / 2));
          return { x, y, w: cw, h: ch };
        })()
      : { x: 0, y: 0, w: W, h: H };
    const scale = Math.min(1, 1024 / Math.max(r.w, r.h));
    const c = document.createElement("canvas");
    c.width = Math.round(r.w * scale);
    c.height = Math.round(r.h * scale);
    c.getContext("2d")?.drawImage(photo.canvas, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.9);
  }

  async function applyAiResult(dataUrl: string) {
    if (!photo) return;
    const edited = await loadPhotoFromUrl(dataUrl);
    setHistory((h) => [...h, photo]);
    setAdjust({ zoom: 1, offsetX: 0, offsetY: 0 });
    setPhoto(edited);
  }

  function undoAi() {
    setHistory((h) => {
      const prev = h[h.length - 1];
      if (prev) {
        setPhoto(prev);
        setAdjust({ zoom: 1, offsetX: 0, offsetY: 0 });
      }
      return h.slice(0, -1);
    });
  }

  async function download() {
    if (!result) return;
    if (paidFeature && !access.canDownload) {
      setShowPaywall(true);
      return;
    }
    if (paidFeature && !(await consumeDownload(access))) {
      setShowPaywall(true);
      return;
    }
    const name = preset ? preset.slug : `passport-${spec.width}x${spec.height}`;
    if (spec.printSheet) {
      const bg = background === "original" ? null : BACKGROUNDS[background].hex;
      const out = await renderPhoto(photo!, { width: spec.width, height: spec.height, background: bg, adjust });
      const sheet = printSheet(out);
      const sheetFormat: OutputFormat = format === "png" ? "png" : "jpg";
      const blob = await new Promise<Blob | null>((r) =>
        sheet.toBlob(r, sheetFormat === "png" ? "image/png" : "image/jpeg", 0.95),
      );
      if (blob) downloadBlob(blob, `${name}-4x6.${sheetFormat}`);
    } else if (result.blob) {
      downloadBlob(result.blob, `${name}.${extensionFor(format, result.blob)}`);
    }
    setShowPaywall(false);
  }

  const busy = status === "loading" || status === "rendering";

  return (
    <div className="rounded-xl border border-brand-100/80 bg-white p-3 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#f7faf7] px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-800 text-white">
            <BadgeCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">Your photo workspace</p>
            <p className="mt-0.5 text-xs font-medium text-slate-500">A few quick steps to a portal-ready photo</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-white px-3 py-1.5 text-xs font-bold text-brand-900">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Processed on your device
        </span>
      </div>
      <div className="grid gap-6 rounded-xl border border-slate-100 bg-white p-2 sm:p-3 lg:grid-cols-[1fr_1.1fr]">
      {/* Preview */}
      <div className="p-1 sm:p-2">
        <div className="relative flex aspect-[4/5] max-h-[65vh] w-full items-center justify-center overflow-hidden rounded-lg bg-[repeating-conic-gradient(#eff5f1_0%_25%,#fff_0%_50%)] bg-[length:24px_24px] ring-1 ring-slate-100">
          {result ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={result.previewUrl}
              alt="Preview of your passport photo"
              className="max-h-full max-w-full rounded-lg transition duration-300 hover:scale-[1.015]"
            />
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="group flex h-full w-full flex-col items-center justify-center p-8 text-center text-slate-600 transition-colors hover:bg-white/50"
            >
              <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-lg bg-brand-800 text-white transition group-hover:rotate-3">
                <ImagePlus className="h-7 w-7" aria-hidden="true" />
              </span>
              <span className="text-base font-semibold text-slate-900">Your photo goes here</span>
              <span className="mt-1.5 max-w-[230px] text-sm leading-6">Upload a photo or take a selfie to see your preview.</span>
              <span className="mt-5 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-bold text-slate-600">Any photo · processed privately</span>
            </button>
          )}
          {busy ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white/60">
              <Loader2 className="h-8 w-8 animate-spin text-brand-700" aria-hidden="true" />
              <span className="sr-only">Processing your photo…</span>
            </div>
          ) : null}
        </div>
        {result ? (
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold">
              {result.width}×{result.height}px
            </span>
            {result.kb !== null ? (
              <span className={`rounded-full px-3 py-1 font-semibold ${result.kb <= spec.maxKB ? "bg-brand-100 text-brand-800" : "bg-red-100 text-red-700"}`}>
                {result.kb.toFixed(1)}KB (limit {spec.maxKB}KB)
              </span>
            ) : (
              <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold">4×6 inch print · 300dpi</span>
            )}
            <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold">{format.toUpperCase()}</span>
            {result.resized ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-800">
                Shrunk to fit the KB limit
              </span>
            ) : null}
          </div>
        ) : null}
        <p aria-live="polite" role={status === "error" ? "alert" : undefined} className={message ? "mt-3 text-sm text-slate-600" : "sr-only"}>
          {message || (status === "ready" && result ? `Photo ready: ${result.width}×${result.height}px${result.kb !== null ? `, ${result.kb.toFixed(1)}KB` : ""}.` : "")}
        </p>
        <div className="mt-4">
          <Checklist
            checks={photo ? checks : null}
            loading={checking}
            reminders={photo ? rules.reminders : []}
            fieldName={preset ? preset.shortName : "Custom"}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-lg bg-brand-800 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-brand-900"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" /> {photo ? "Change photo" : "Upload photo"}
          </button>
          <button
            type="button"
            onClick={() => setCameraOpen(true)}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3.5 text-sm font-bold text-slate-800 transition hover:border-brand-200 hover:bg-brand-50/50"
          >
            <Camera className="h-4 w-4" aria-hidden="true" /> Take selfie
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          {cameraOpen ? (
            <CameraCapture
              onCapture={(f) => {
                setCameraOpen(false);
                onFile(f);
              }}
              onClose={closeCamera}
              onFallback={cameraFallback}
            />
          ) : null}
        </div>

        <FieldPicker
          value={slug}
          onChange={(v) => {
            setSlug(v);
            const p = findPreset(v);
            if (p) setBackground(p.background);
          }}
        />

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold text-slate-900">File type</legend>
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
                  name="file-type"
                  value={f.id}
                  checked={format === f.id}
                  onChange={() => setFormat(f.id)}
                  className="sr-only"
                />
                .{f.label.toLowerCase()}
                <span className="block text-[11px] font-normal text-slate-500">{f.note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {slug === CUSTOM ? (
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["width", "Width (px)"],
                ["height", "Height (px)"],
                ["maxKB", "Max size (KB)"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="block text-xs font-semibold">
                {label}
                <input
                  type="number"
                  inputMode="numeric"
                  min={k === "maxKB" ? 5 : 100}
                  max={k === "maxKB" ? 5000 : 3000}
                  value={custom[k]}
                  onChange={(e) => setCustom({ ...custom, [k]: Math.max(1, Number(e.target.value) || 0) })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal"
                />
              </label>
            ))}
          </div>
        ) : null}

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Background</legend>
          <div className="flex flex-wrap gap-2">
            {(["white", "red", "blue", "original"] as Background[]).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBackground(b)}
                aria-pressed={background === b}
                className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold ${
                  background === b ? "border-brand-700 bg-brand-50 text-brand-900" : "border-slate-300"
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full border border-slate-300"
                  style={{
                    background: b === "original" ? "linear-gradient(135deg,#94a3b8,#e2e8f0)" : BACKGROUNDS[b].hex,
                  }}
                />
                {b === "original" ? "Keep original (free)" : BACKGROUNDS[b].label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="space-y-3 rounded-lg border border-slate-100 bg-[#f8faf8] p-4">
          <label className="flex items-center gap-3 text-sm font-semibold">
            <ZoomIn className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="w-20">Zoom</span>
            <input
              type="range"
              min={0.6}
              max={1.8}
              step={0.02}
              value={adjust.zoom}
              onChange={(e) => setAdjust({ ...adjust, zoom: Number(e.target.value) })}
              className="w-full accent-brand-700"
            />
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold">
            <Move className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="w-20">Left/right</span>
            <input
              type="range"
              min={-0.4}
              max={0.4}
              step={0.01}
              value={adjust.offsetX}
              onChange={(e) => setAdjust({ ...adjust, offsetX: Number(e.target.value) })}
              className="w-full accent-brand-700"
            />
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold">
            <Move className="h-4 w-4 shrink-0 rotate-90" aria-hidden="true" />
            <span className="w-20">Up/down</span>
            <input
              type="range"
              min={-0.4}
              max={0.4}
              step={0.01}
              value={adjust.offsetY}
              onChange={(e) => setAdjust({ ...adjust, offsetY: Number(e.target.value) })}
              className="w-full accent-brand-700"
            />
          </label>
          <button
            type="button"
            onClick={() => setAdjust({ zoom: 1, offsetX: 0, offsetY: 0 })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Reset position
          </button>
        </div>

        {photo ? (
          <AiEditor
            getSource={aiSource}
            onEdited={applyAiResult}
            canUndo={history.length > 0}
            onUndo={undoAi}
            access={access}
            onNeedPayment={() => setShowPaywall(true)}
          />
        ) : null}

        <button
          type="button"
          disabled={!result || busy}
          onClick={download}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-4 text-base font-bold text-white transition hover:bg-brand-950 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-5 w-5" aria-hidden="true" />
          Download
        </button>
        {!paidFeature ? (
          <p className="text-xs text-slate-500">
            Keeping your original background is free. A new background or print sheet needs a pack: ₦300 for 5 photos, or ₦500 for daily access.
          </p>
        ) : null}

        {showPaywall ? (
          <Paywall
            access={access}
            onUnlocked={() => {
              setShowPaywall(false);
            }}
          />
        ) : null}

        <p className="text-xs text-slate-500">
          Requirements differ between portals and change over time. Always check the size and KB limit shown on your
          portal&apos;s upload page, and use &quot;Custom size&quot; if it&apos;s different.
        </p>
      </div>
      </div>
    </div>
  );
}
