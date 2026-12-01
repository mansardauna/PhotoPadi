import { Faq, HowItWorks, PresetLinks, Pricing, TrustBar } from "@/components/sections";
import { PhotoTool } from "@/components/photo-tool";

const faq = [
  {
    q: "Which portals does this work for?",
    a: "Any portal that asks for a passport photograph as a JPG: university and polytechnic portals, Post-UTME screening, NYSC, job applications and visa forms. Pick a preset or type in your portal's exact size and KB limit.",
  },
  {
    q: "Is my photo safe?",
    a: "Yes. Everything happens inside your browser on your own phone or computer. Your photo is never uploaded to our server.",
  },
  {
    q: "Can I use a selfie?",
    a: "Yes. Stand facing a window for good light, hold the phone at eye level, and keep a neutral expression. We crop and clean up the rest.",
  },
  {
    q: "What do I get for ₦300?",
    a: "One clean download without the watermark, with the background changed to white, red or blue, or a print-ready sheet of eight passport photos. The ₦500 pass gives unlimited downloads for 24 hours.",
  },
  {
    q: "Can I wear my hijab?",
    a: "Religious head coverings are generally accepted as long as your full face is clearly visible, from forehead to chin. Check your portal's instructions to be sure.",
  },
];

export default function Home() {
  return (
    <>
      <section className="border-b border-emerald-100 bg-gradient-to-b from-emerald-50 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:pt-14">
          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Passport photo for any Nigerian portal, <span className="text-emerald-700">in one minute.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-700 sm:text-lg">
            Snap a selfie. We crop it to passport size, change the background to white or red, and shrink it to
            20KB, 50KB or whatever your school, NYSC or visa portal asks for.
          </p>
          <div className="mt-5">
            <TrustBar />
          </div>
        </div>
      </section>
      <section id="tool" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8">
        <PhotoTool />
      </section>
      <HowItWorks />
      <PresetLinks />
      <Pricing />
      <Faq items={faq} />
    </>
  );
}
