"use client";

import { Camera, CameraRotate, X } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

/**
 * Full-screen camera using getUserMedia, so "Take selfie" opens the camera on
 * phones and laptops alike. Calls onFallback if the camera can't be used.
 */
export function CameraCapture({
  onCapture,
  onClose,
  onFallback,
}: {
  onCapture: (file: File) => void;
  onClose: () => void;
  onFallback: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    (async () => {
      setReady(false);
      if (!navigator.mediaDevices?.getUserMedia) {
        onFallback();
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1920 } },
          audio: false,
        });
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        const v = videoRef.current;
        if (v) {
          v.srcObject = stream;
          await v.play().catch(() => {});
          setReady(true);
        }
      } catch (e) {
        if (cancelled) return;
        const name = e instanceof DOMException ? e.name : "";
        setError(
          name === "NotAllowedError"
            ? "Camera access was blocked. Allow the camera in your browser settings, or upload a photo instead."
            : "We couldn't open your camera. You can upload a photo instead.",
        );
      }
    })();
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [facing, onFallback]);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  function snap() {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext("2d")!;
    if (facing === "user") {
      // Save the selfie the right way round (the preview is mirrored).
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0);
    c.toBlob((b) => b && onCapture(new File([b], "selfie.jpg", { type: "image/jpeg" })), "image/jpeg", 0.95);
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Take a selfie"
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-white focus:outline-none"
    >
      <div className="flex items-center justify-between px-4 py-3">
        <p className="text-sm font-semibold">Face the light, look straight at the camera</p>
        <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-white/10" aria-label="Close camera">
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`h-full w-full object-contain ${facing === "user" ? "-scale-x-100" : ""}`}
        />
        {/* Head guide */}
        {ready ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 aspect-[3/4] h-[55%] -translate-x-1/2 -translate-y-[55%] rounded-[50%] border-2 border-dashed border-white/70"
          />
        ) : null}
        {error ? (
          <div role="alert" className="absolute inset-x-6 top-1/3 rounded-lg bg-white p-4 text-center text-sm text-slate-900">
            <p>{error}</p>
            <button type="button" onClick={onFallback} className="mt-3 rounded-lg bg-brand-800 px-4 py-2 font-semibold text-white">
              Choose a photo instead
            </button>
          </div>
        ) : !ready ? (
          <p className="absolute text-sm text-white/80" aria-live="polite">
            Opening camera…
          </p>
        ) : null}
      </div>
      <div className="flex items-center justify-center gap-10 px-4 py-6">
        <span className="w-12" />
        <button
          type="button"
          onClick={snap}
          disabled={!ready}
          aria-label="Take photo"
          className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-white bg-white/20 hover:bg-white/30 disabled:opacity-40"
        >
          <Camera size={30} weight="fill" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setFacing((f) => (f === "user" ? "environment" : "user"))}
          aria-label="Switch camera"
          className="flex h-12 w-12 items-center justify-center rounded-full hover:bg-white/10"
        >
          <CameraRotate size={26} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
