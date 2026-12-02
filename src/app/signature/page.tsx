import type { Metadata } from "next";
import { SignatureTool } from "@/components/signature-tool";
import { Faq, PageHero, PresetLinks, TrustBar } from "@/components/sections";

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
      <PageHero
        title={
          <>
            Signature resizer for portal uploads <span className="text-blue-700">(free)</span>
          </>
        }
        intro="Photograph your signature on paper. We remove the grey paper and shadows, crop it, and resize it to the size and KB limit your portal asks for."
      >
        <div className="mt-5">
          <TrustBar />
        </div>
      </PageHero>
      <section className="mx-auto max-w-6xl px-4 py-8">
        <SignatureTool />
      </section>
      <Faq items={faq} />
      <PresetLinks />
    </>
  );
}
