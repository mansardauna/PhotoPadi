import { ArrowRight, Check, CheckCircle2, PenLine, Printer, ScanFace, ShieldCheck, Smartphone, Sparkles, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PLANS } from "@/lib/plans";
import { PRESETS } from "@/lib/presets";

/* ---------- shared bits ---------- */

export const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800";
export const btnSecondary =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50";

export function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`mb-2 text-xs font-medium uppercase tracking-wider ${light ? "text-blue-300" : "text-blue-700"}`}>{children}</p>
  );
}

export function Heading({ children, light = false, className = "" }: { children: React.ReactNode; light?: boolean; className?: string }) {
  return (
    <h2 className={`text-2xl font-semibold tracking-tight sm:text-3xl ${light ? "text-white" : "text-slate-900"} ${className}`}>
      {children}
    </h2>
  );
}

function Tag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 ${className}`}
    >
      {children}
    </span>
  );
}

export function TrustBar({ light = false }: { light?: boolean }) {
  const items = [
    { icon: ShieldCheck, text: "Processed on your phone, never stored" },
    { icon: Zap, text: "Ready in under a minute" },
    { icon: Smartphone, text: "Works on any smartphone" },
  ];
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 text-sm ${light ? "text-blue-100" : "text-slate-600"}`}>
      {items.map((i) => (
        <li key={i.text} className="flex items-center gap-1.5">
          <i.icon className="h-4 w-4 text-blue-700" aria-hidden="true" /> {i.text}
        </li>
      ))}
    </ul>
  );
}

/* ---------- hero ---------- */

export function HomeHero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-6 select-none text-center font-display text-[20vw] font-black leading-none tracking-tight text-slate-100 lg:text-[200px]"
      >
        PHOTOPADI
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-24 sm:pt-32 lg:grid-cols-[1.1fr_0.9fr] lg:pt-40">
        <div>
          <p className="mb-3 text-sm font-medium text-blue-700">Passport photo maker for Nigerian portals</p>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Snap it. Fix it. <span className="text-blue-700">Upload it.</span>
          </h1>
          <p className="mt-4 max-w-lg text-base text-slate-600 sm:text-lg">
            Pick where you&apos;ll use the photo. We crop it, change the background, check it against the requirements
            and shrink it to the KB limit. Need a fix? Tell the AI what to change.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="#tool" className={btnPrimary}>
              Get started free <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="#portals" className={btnSecondary}>
              See portals
            </Link>
          </div>
          <div className="mt-8">
            <TrustBar />
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="grid grid-cols-[0.8fr_auto_1fr] items-center gap-3">
            <figure>
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                <Image
                  src="/images/hero-original.jpg"
                  alt="The original selfie, taken against an orange wall"
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2 text-xs text-slate-500">Your photo</figcaption>
            </figure>
            <ArrowRight className="h-5 w-5 text-slate-400" aria-hidden="true" />
            <figure>
              <div className="rounded-lg border border-slate-200 bg-white p-1.5">
                <div className="relative aspect-[35/45] overflow-hidden rounded bg-white">
                  <Image
                    src="/images/hero-passport-man.jpg"
                    alt="The same photo made into a passport photo with PhotoPadi: white background, passport crop"
                    fill
                    priority
                    sizes="220px"
                    className="object-cover"
                  />
                </div>
              </div>
              <figcaption className="mt-2 text-xs text-slate-500">
                Passport photo · <span className="font-medium text-emerald-700">under 20KB</span>
              </figcaption>
            </figure>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Tag>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> White background
            </Tag>
            <Tag>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> Neutral expression
            </Tag>
            <Tag>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> Head straight
            </Tag>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- stats strip ---------- */

export function StatsStrip() {
  const stats = [
    { v: `${PRESETS.length}+`, l: "Portal presets" },
    { v: "20KB", l: "Exact KB limits" },
    { v: "₦300", l: "Clean download" },
    { v: "100%", l: "Processed on your phone" },
  ];
  return (
    <section className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.l}>
            <div className="text-3xl font-semibold tracking-tight text-slate-900">{s.v}</div>
            <div className="text-sm text-slate-500">{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- photo feature ---------- */

export function PhotoFeature() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2">
      <div>
        <Eyebrow>Every portal, one tool</Eyebrow>
        <Heading>Passport photos for every portal in Nigeria</Heading>
        <p className="mt-4 max-w-md text-slate-600">
          University portals, Post-UTME screening, NYSC, visas, CVs and printed photos for exam centres. Pick where
          you&apos;ll use it and PhotoPadi sets the size, background and KB limit for you, then checks the result
          against the rules.
        </p>
        <Link href="#portals" className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:underline">
          Explore portals <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="relative mx-auto w-full max-w-md">
        <div className="relative aspect-[4/3.4] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
          <Image
            src="/images/builders-hijab-laptop.jpg"
            alt="A young woman in a blue hijab working on a laptop"
            fill
            sizes="(max-width: 1024px) 100vw, 480px"
            className="object-cover"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Tag>
            <ScanFace className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" /> Requirement check passed
          </Tag>
          <Tag>
            <Sparkles className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" /> Hijab neatened with AI
          </Tag>
        </div>
      </div>
    </section>
  );
}

/* ---------- navy panel ---------- */

export function BeyondPanel() {
  const features = [
    { icon: ScanFace, title: "Requirement check", text: "Face, eyes, head position, light, sharpness, background, size and KB, checked on your phone." },
    { icon: Sparkles, title: "Fix it with AI", text: "Type what to fix, like lighting, shadows or clothing. Your face stays exactly the same." },
    { icon: Printer, title: "Print sheet", text: "Eight 35×45mm photos on a 4×6 sheet for exam centres, embassies and offices." },
    { icon: PenLine, title: "Signature cleaner", text: "Turn a photo of your signature into a clean 300×100px JPG, free." },
  ];
  return (
    <section className="px-4 py-6">
      <div className="mx-auto grid max-w-6xl gap-10 rounded-lg bg-[#0B1E4A] p-8 text-white sm:p-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Eyebrow light>More than a photo</Eyebrow>
          <Heading light>Beyond a passport photo</Heading>
          <p className="mt-4 max-w-sm text-blue-100/80">
            Everything you need to get past the upload page the first time, in one place.
          </p>
          <Link
            href="#tool"
            className="mt-6 inline-flex rounded-md bg-white px-4 py-2.5 text-sm font-medium text-[#0B1E4A] transition-colors hover:bg-blue-50"
          >
            Start now
          </Link>
        </div>
        <div className="grid gap-px overflow-hidden rounded-md border border-white/10 bg-white/10 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title} className="bg-[#0B1E4A] p-5">
              <f.icon className="mb-3 h-5 w-5 text-blue-300" aria-hidden="true" />
              <h3 className="font-medium">{f.title}</h3>
              <p className="mt-1 text-sm text-blue-100/75">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- who we serve ---------- */

export function WhoWeServe() {
  const people = [
    { img: "/images/explorers-boy-laptop.jpg", title: "Students", text: "Post-UTME, school portals and ID cards." },
    { img: "/images/hero-lagos-lab.jpg", title: "Corps members", text: "NYSC portal and camp documents." },
    { img: "/images/laptop-fellow.jpg", title: "Job seekers", text: "Professional CV and application photos." },
    { img: "/images/cohort-hijab-gathering.jpg", title: "Business centres", text: "Day pass for many customers at once." },
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <Eyebrow>Who we serve</Eyebrow>
      <Heading className="mb-8">Made for you</Heading>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {people.map((p) => (
          <article key={p.title} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="relative aspect-[4/3]">
              <Image src={p.img} alt="" fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover" />
            </div>
            <div className="p-4">
              <h3 className="font-medium text-slate-900">{p.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{p.text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------- how it works ---------- */

export function HowItWorks() {
  const steps = [
    ["Upload or snap", "Take a selfie against any wall, or upload a photo you already have."],
    ["We fix it", "We find your face, crop it, change the background, check the rules and shrink it to your KB limit."],
    ["Download & upload", "Download the JPG and upload it to your portal, or print the 4×6 sheet."],
  ];
  return (
    <section className="border-y border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Eyebrow>How it works</Eyebrow>
        <Heading className="mb-8">Three steps</Heading>
        <ol className="grid gap-6 sm:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title}>
              <span className="mb-3 flex h-8 w-8 items-center justify-center rounded-full border border-blue-200 bg-white text-sm font-medium text-blue-700">
                {i + 1}
              </span>
              <h3 className="font-medium text-slate-900">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- pricing ---------- */

export function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
      <Eyebrow>Pricing</Eyebrow>
      <Heading>Simple prices</Heading>
      <p className="mb-8 mt-2 text-slate-600">Cheaper than a cybercafé, and you don&apos;t have to leave home.</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="text-3xl font-semibold text-slate-900">Free</div>
          <div className="mb-4 text-sm text-slate-500">Resize &amp; compress</div>
          <ul className="space-y-2 text-sm text-slate-600">
            {["Crop to passport shape", "Reduce to 20KB, 50KB or any limit", "Automatic requirement check", "Signature cleaner & resizer"].map((t) => (
              <li key={t} className="flex gap-2">
                <Check className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" /> {t}
              </li>
            ))}
          </ul>
        </div>
        {Object.values(PLANS).map((p) => {
          const featured = p.id === "daypass";
          return (
            <div key={p.id} className={`rounded-lg border bg-white p-6 ${featured ? "border-blue-700" : "border-slate-200"}`}>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-semibold text-slate-900">₦{p.priceNaira}</div>
                {featured ? <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">Best value</span> : null}
              </div>
              <div className="mb-4 text-sm text-slate-500">{p.label}</div>
              <ul className="space-y-2 text-sm text-slate-600">
                {["White, red or blue background", "Print sheet with eight 35×45mm photos", `${p.aiEdits} AI edits included`, p.note].map((t) => (
                  <li key={t} className="flex gap-2">
                    <Check className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-16">
      <Eyebrow>FAQ</Eyebrow>
      <Heading className="mb-6">Questions</Heading>
      <div className="divide-y divide-slate-200 border-y border-slate-200">
        {items.map((i) => (
          <details key={i.q} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-900 [&::-webkit-details-marker]:hidden">
              {i.q}
              <span className="text-lg text-slate-400 transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{i.a}</p>
          </details>
        ))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </section>
  );
}

/* ---------- portal links ---------- */

export function PresetLinks({ exclude }: { exclude?: string }) {
  return (
    <section id="portals" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
      <Eyebrow>Portals</Eyebrow>
      <Heading className="mb-8">Pick your portal</Heading>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PRESETS.filter((p) => p.slug !== exclude).map((p) => (
          <Link
            key={p.slug}
            href={`/${p.slug}`}
            className="group rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-blue-700"
          >
            <div className="font-medium text-slate-900">{p.shortName}</div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              {p.printSheet ? "4×6 inch print sheet" : `${p.width}×${p.height}px · ${p.maxKB}KB`}
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-700" aria-hidden="true" />
            </div>
          </Link>
        ))}
        <Link href="/signature" className="group rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-blue-700">
          <div className="font-medium text-slate-900">Signature resizer (free)</div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            300×100px · under 20KB
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-700" aria-hidden="true" />
          </div>
        </Link>
      </div>
    </section>
  );
}

/* ---------- inner page hero ---------- */

export function PageHero({ title, intro, children }: { title: React.ReactNode; intro: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:pt-16">
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-slate-600">{intro}</p>
        {children}
      </div>
    </section>
  );
}
