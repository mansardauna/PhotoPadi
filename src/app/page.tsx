import { Faq, HowItWorks, PresetLinks, Pricing, TrustBar } from "@/components/sections";
import { PhotoTool } from "@/components/photo-tool";
import { ArrowDown, ArrowRight, Check, Sparkles } from "lucide-react";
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
        <div className="hero-glow hero-glow-one" aria-hidden="true" />
        <div className="hero-glow hero-glow-two" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.04fr_.96fr] lg:gap-16 lg:py-24">
          <div className="motion-rise relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3.5 py-2 text-xs font-bold tracking-wide text-brand-900 shadow-sm">
              <Sparkles className="h-4 w-4 text-brand-700" aria-hidden="true" />
              YOUR PHOTO, PORTAL-READY
            </div>
            <h1 className="max-w-3xl text-[2.65rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-6xl">
              Your passport photo, <span className="text-brand-700">sorted.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Get the right size, background and file size for your Nigerian portal — in about a minute, right on your phone.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#tool"
                className="inline-flex items-center gap-2 rounded-2xl bg-brand-800 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-900/15 transition duration-200 hover:-translate-y-0.5 hover:bg-brand-900 hover:shadow-xl"
              >
                Make my photo <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/signature"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-5 py-3.5 text-sm font-bold text-slate-800 transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-white"
              >
                Resize a signature
              </Link>
            </div>
            <div className="mt-9">
              <TrustBar />
            </div>
          </div>

          <div className="motion-rise motion-rise-delay-1 relative mx-auto w-full max-w-[500px]">
            <div className="photo-showcase relative rounded-[2rem] border border-white/80 bg-white/75 p-4 shadow-[0_30px_90px_-35px_rgba(15,80,54,.36)] backdrop-blur sm:p-6">
              <div className="flex items-center justify-between px-1 pb-4">
                <div>
                  <p className="text-sm font-extrabold text-slate-900">Looking good already</p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">A little polish, then you&apos;re set.</p>
                </div>
                <span className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800">JPG · 50KB</span>
              </div>
              <div className="portrait-scene relative mx-auto flex aspect-[4/4.5] w-full max-w-[330px] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#d9edfb] via-[#eaf4fb] to-[#f6eee5]">
                <div className="portrait-sun absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/50 blur-2xl" />
                <div className="portrait-frame absolute inset-5 rounded-xl border border-white/70" />
                <div className="portrait-person relative mt-5 flex h-[82%] w-[66%] flex-col items-center">
                  <div className="portrait-hair relative z-10 h-[39%] w-[58%] rounded-[48%_48%_42%_42%] bg-[#29261f] shadow-lg" />
                  <div className="portrait-face relative z-20 -mt-24 h-[39%] w-[43%] rounded-[48%_48%_44%_44%] bg-[#b87654] shadow-inner">
                    <span className="absolute left-[24%] top-[48%] h-1 w-1 rounded-full bg-[#36231d]" />
                    <span className="absolute right-[24%] top-[48%] h-1 w-1 rounded-full bg-[#36231d]" />
                    <span className="absolute bottom-[22%] left-1/2 h-1 w-3 -translate-x-1/2 rounded-full bg-[#70412f]" />
                  </div>
                  <div className="relative z-10 -mt-1 h-[46%] w-[86%] rounded-t-[48%] bg-gradient-to-br from-[#328cc6] to-[#173d63] shadow-lg" />
                </div>
                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-xl border border-white/80 bg-white/90 px-3 py-2 text-xs font-bold text-slate-700 shadow-md">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-brand-800">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  Face centered
                </div>
                <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-xl border border-white/80 bg-white/90 px-3 py-2 text-xs font-bold text-brand-900 shadow-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-brand-500" />
                  Ready to upload
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Your photo stays on this device</p>
                  <p className="mt-0.5 text-sm font-extrabold text-slate-900">Private by design</p>
                </div>
                <ArrowDown className="h-5 w-5 text-brand-700" aria-hidden="true" />
              </div>
            </div>
            <div className="motion-float absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-2xl border border-brand-100 bg-white px-4 py-3 text-xs font-bold text-slate-700 shadow-xl sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Check className="h-4 w-4" aria-hidden="true" />
              </span>
              No app. No photo upload.
            </div>
          </div>
        </div>
      </section>
      <section id="tool" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-700">Let&apos;s get started</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">Make your portal-ready photo</h2>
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
