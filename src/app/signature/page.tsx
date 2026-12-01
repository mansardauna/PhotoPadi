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
      <section className="border-b border-emerald-100 bg-gradient-to-b from-emerald-50 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-10">
          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Signature resizer for portal uploads <span className="text-emerald-700">(free)</span>
          </h1>
          <p className="mt-3 max-w-2xl text-slate-700">
            Photograph your signature on paper. We remove the grey paper and shadows, crop it, and resize it to the
            size and KB limit your portal asks for.
          </p>
          <div className="mt-5">
            <TrustBar />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8">
        <SignatureTool />
      </section>
      <Faq items={faq} />
      <PresetLinks />
    </>
  );
}
