import {
  BeyondPanel,
  Eyebrow,
  Faq,
  Heading,
  HomeHero,
  HowItWorks,
  PhotoFeature,
  PresetLinks,
  Pricing,
  StatsStrip,
  WhoWeServe,
} from "@/components/sections";
import { PhotoTool } from "@/components/photo-tool";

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
      <HomeHero />
      <StatsStrip />
      <PhotoFeature />
      <section id="tool" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <Eyebrow>Make yours now</Eyebrow>
            <Heading>Your photo, portal-ready</Heading>
          </div>
          <p className="max-w-sm text-sm text-slate-600">Free to try. Pay only when you want the clean download.</p>
        </div>
        <PhotoTool />
      </section>
      <BeyondPanel />
      <WhoWeServe />
      <HowItWorks />
      <PresetLinks />
      <Pricing />
      <Faq items={faq} />
    </>
  );
}
