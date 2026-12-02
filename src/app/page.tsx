import { Faq, HowItWorks, PresetLinks, Pricing, TrustBar } from "@/components/sections";
import { PhotoTool } from "@/components/photo-tool";
import { ArrowDown, ArrowRight, Check, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const faq = [
  {
    q: "Which portals does this work for?",
    a: "Any portal that asks for a passport photograph as a JPG: university and polytechnic portals, Post-UTME screening, NYSC, job applications and visa forms. Pick a preset or type in your portal's exact size and KB limit.",
  },
  {
    q: "Is my photo safe?",
    a: "Yes. Cropping, background change, compression and the requirement check all happen inside your browser on your own phone or computer, and your photo is never uploaded to our server. Only if you choose an AI edit is the photo sent to Google's AI to make that edit, and we don't store it.",
  },
  {
    q: "Can I use a selfie?",
    a: "Yes. Stand facing a window for good light, hold the phone at eye level, and keep a neutral expression. We crop and clean up the rest.",
  },
  {
    q: "What do I get for ₦300?",
    a: "One clean download without the watermark, with the background changed to white, red or blue, or a print-ready sheet of eight passport photos, plus 3 AI edits. The ₦500 pass gives unlimited downloads and 15 AI edits for 24 hours.",
  },
  {
    q: "What does the AI edit do?",
    a: "Type what you want fixed, like 'make the lighting brighter' or 'change my shirt to plain navy', and the AI edits your photo. It can fix lighting, shadows, colours, clothing and head coverings, but never changes your face, skin tone or features, because official photos must show you as you are.",
  },
  {
    q: "How does the requirement check work?",
    a: "After you pick where you'll use the photo, we check it automatically: one clear face, eyes open, head straight, neutral expression, good light, sharpness, plain background, size and KB limit. Anything that needs fixing is marked so you can fix it before you pay or upload.",
  },
  {
    q: "Can I wear my hijab?",
    a: "Religious head coverings are generally accepted as long as your full face is clearly visible, from forehead to chin. Check your portal's instructions to be sure.",
  },
];

export default function Home() {
  return (
    <>
      <section className="hero-shell relative isolate overflow-hidden border-b border-brand-100">
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.04fr_.96fr] lg:gap-16 lg:py-24">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3.5 py-2 text-xs font-bold tracking-wide text-brand-900">
              <Sparkles className="h-4 w-4 text-brand-700" aria-hidden="true" />
              YOUR PHOTO, PORTAL-READY
            </div>
            <h1 className="max-w-3xl text-[2.65rem] font-semibold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-6xl">
              Your passport photo, <span className="text-brand-700">sorted.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Get the right size, background and file size for your Nigerian portal — in about a minute, right on your phone.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#tool"
                className="inline-flex items-center gap-2 rounded-lg bg-brand-800 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-900"
              >
                Make my photo <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/signature"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white/80 px-5 py-3.5 text-sm font-bold text-slate-800 transition hover:border-brand-300 hover:bg-white"
              >
                Resize a signature
              </Link>
            </div>
            <div className="mt-9">
              <TrustBar />
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between px-1 pb-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Before and after</p>
                  <p className="mt-0.5 text-xs text-slate-500">A real selfie, made portal-ready by PhotoPadi.</p>
                </div>
                <span className="hidden whitespace-nowrap rounded-md bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800 sm:inline">JPG · under 20KB</span>
              </div>
              <div className="grid grid-cols-[0.85fr_auto_1fr] items-center gap-3">
                <figure>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                    <Image
                      src="/images/hero-original.jpg"
                      alt="The original selfie, taken against an orange wall"
                      fill
                      sizes="180px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-2 text-xs text-slate-500">Your photo</figcaption>
                </figure>
                <ArrowRight className="h-5 w-5 text-slate-400" aria-hidden="true" />
                <figure>
                  <div className="relative aspect-[35/45] overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <Image
                      src="/images/hero-passport-man.jpg"
                      alt="The same photo as a passport photo: white background, passport crop"
                      fill
                      priority
                      sizes="220px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-2 text-xs text-slate-500">Passport photo · 413×531</figcaption>
                </figure>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2 text-xs text-slate-700">
                {["White background", "Face centred", "Head straight", "Under 20KB"].map((t) => (
                  <li key={t} className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1">
                    <Check className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" /> {t}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-xs text-slate-500">Your photo stays on this device</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">Private by design</p>
                </div>
                <ArrowDown className="h-5 w-5 text-brand-700" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="tool" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Let&apos;s get started</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Make your portal-ready photo</h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-slate-500">Choose your portal, add a photo, and we&apos;ll take care of the details.</p>
        </div>
        <PhotoTool />
      </section>
      <HowItWorks />
      <PresetLinks />
      <Pricing />
      <Faq items={faq} />
    </>
  );
}
