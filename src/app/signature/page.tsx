import { AdSlot } from "@/components/ad-slot";
import type { Metadata } from "next";
import { SignatureTool } from "@/components/signature-tool";
import { Faq, PresetLinks, TrustBar } from "@/components/sections";

export const metadata: Metadata = {
  title: "Resize signature for portal upload (free, under 20KB)",
  description:
    "Turn a photo of your signature into a clean white-background JPG for JAMB, Post-UTME, NYSC and school portals. Resize to 300×100px and reduce to 20KB, free.",
  keywords: ["resize signature 20kb", "signature upload portal", "signature white background online"],
  alternates: { canonical: "/signature" },
};

const faq = [
  {
    q: "How do I take a good signature photo?",
    a: "Sign on plain white paper with a black or blue pen, then take the photo in good daylight, straight from above, with no shadow from your phone.",
  },
  {
    q: "Is it really free?",
    a: "Yes. The signature cleaner and resizer is free, with no watermark.",
  },
  {
    q: "Is my signature uploaded anywhere?",
    a: "No. It's processed in your browser on your own device and never sent to our server.",
  },
];

export default function SignaturePage() {
  return (
    <>
      <section className="hero-shell relative isolate overflow-hidden border-b border-brand-100">
        <div className="hero-glow hero-glow-one" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-12 sm:px-8 sm:pb-12 sm:pt-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Free portal helper</p>
          <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
            Signature resizer for portal uploads <span className="text-brand-700">(free)</span>
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-600">
            Photograph your signature on paper. We remove the grey paper and shadows, crop it, and resize it to the
            size and KB limit your portal asks for.
          </p>
          <div className="mt-5">
            <TrustBar />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <SignatureTool />
      </section>
      <AdSlot kind="native" className="px-5 pb-6 sm:px-8" />
      <Faq items={faq} />
      <AdSlot kind="banner" className="py-6" />
      <PresetLinks />
    </>
  );
}
