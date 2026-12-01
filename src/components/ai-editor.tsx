"use client";

import { Loader2, Sparkles, Undo2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { AI_SUGGESTIONS, blockedReason } from "@/lib/ai-guard";
import { aiToken } from "@/lib/unlock";

const CONSENT_KEY = "photopadi.ai-consent.v1";
const CONSENT_EVENT = "photopadi-ai-consent";

function readConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY) === "yes";
  } catch {
    return false;
  }
}

function subscribeConsent(cb: () => void) {
  window.addEventListener(CONSENT_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CONSENT_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function setStoredConsent(value: boolean) {
  try {
    localStorage.setItem(CONSENT_KEY, value ? "yes" : "no");
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function AiEditor({
  getSource,
  onEdited,
  canUndo,
  onUndo,
  onNeedPayment,
}: {
  getSource: () => string | null; // JPEG data URL of the current photo
  onEdited: (dataUrl: string) => Promise<void>;
  canUndo: boolean;
  onUndo: () => void;
  onNeedPayment: () => void;
}) {
  const [prompt, setPrompt] = useState("");
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState<number | null>(null);

  async function apply() {
    setError("");
    const text = prompt.trim();
    const blocked = blockedReason(text);
    if (blocked) return setError(blocked);
    if (text.length < 3) return setError("Describe the change you want.");
    if (!consent) return setError("Please tick the box to allow the AI edit.");
    const token = aiToken();
    if (!token) {
      onNeedPayment();
      return setError("AI edits come with any payment: ₦300 includes 3 edits, the ₦500 pass includes 15.");
    }
    const image = getSource();
    if (!image) return setError("Upload a photo first.");
    setBusy(true);
    try {
      const res = await fetch("/api/ai-edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, prompt: text, image }),
      });
      const data = (await res.json().catch(() => ({}))) as { image?: string; remaining?: number; error?: string };
      if (!res.ok || !data.image) throw new Error(data.error ?? "The AI edit failed. Please try again.");
      await onEdited(data.image);
      setRemaining(data.remaining ?? null);
      setPrompt("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "The AI edit failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-violet-200 bg-violet-50/60 p-4">
      <h3 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-violet-950">
        <Sparkles className="h-4 w-4" aria-hidden="true" /> Fix it with AI
      </h3>
      <p className="mb-3 text-xs text-violet-900/80">
        Describe what to fix: lighting, shadows, clothing, head covering or colours. Your face stays exactly the same.
      </p>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {AI_SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setPrompt(s)}
            className="rounded-full border border-violet-200 bg-white px-2.5 py-1 text-xs font-medium text-violet-900 hover:bg-violet-100"
          >
            {s}
          </button>
        ))}
      </div>
      <label className="sr-only" htmlFor="ai-prompt">
        Describe your edit
      </label>
      <textarea
        id="ai-prompt"
        rows={2}
        maxLength={300}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g. Make the light brighter and change my shirt to plain white"
        className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-sm focus:border-violet-600 focus:outline-none"
      />
      <label className="mt-2 flex items-start gap-2 text-xs text-violet-950">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setStoredConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-violet-700"
        />
        I agree to send this photo to Google&apos;s AI to make the edit. PhotoPadi doesn&apos;t store it.
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={apply}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-800 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
          {busy ? "Editing… (up to 20 seconds)" : "Apply AI edit"}
        </button>
        {canUndo ? (
          <button
            type="button"
            onClick={onUndo}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm font-semibold text-violet-900"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" /> Undo AI edit
          </button>
        ) : null}
        {remaining !== null ? <span className="text-xs text-violet-900">{remaining} AI edits left</span> : null}
      </div>
      {error ? (
        <p role="alert" className="mt-2 rounded-lg bg-white px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </section>
  );
}
