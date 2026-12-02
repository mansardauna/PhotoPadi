import { ArrowRight, Check, Download, ShieldCheck, Smartphone, Upload, WandSparkles, Zap } from "lucide-react";
import Link from "next/link";
import { PLANS } from "@/lib/plans";
import { PRESETS } from "@/lib/presets";

export function TrustBar() {
  const items = [
    { icon: ShieldCheck, text: "Processed on your phone, never stored" },
    { icon: Zap, text: "Ready in under a minute" },
    { icon: Smartphone, text: "Works on any smartphone" },
  ];
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-brand-950 sm:text-sm">
      {items.map((i) => (
        <li key={i.text} className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100/80 text-brand-800">
            <i.icon className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          {i.text}
        </li>
      ))}
    </ul>
  );
}

export function HowItWorks() {
  const steps = [
    { title: "Upload or snap", text: "Take a selfie against any wall, or upload a photo you already have.", icon: Upload },
    { title: "We fix the details", text: "We crop, set the background and shrink it to your portal's KB limit.", icon: WandSparkles },
    { title: "Download & upload", text: "Get your JPG, ready for your portal or a print sheet.", icon: Download },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Easy as 1, 2, 3</p>
      <h2 className="mb-8 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">From selfie to submitted</h2>
      <ol className="grid gap-4 sm:grid-cols-3">
        {steps.map(({ title, text, icon: Icon }, i) => (
          <li key={title} className="interactive-card relative overflow-hidden rounded-xl border border-slate-200/80 bg-white p-6 sm:p-7">
            <span className="absolute right-5 top-3 text-6xl font-black tracking-tighter text-brand-50" aria-hidden="true">
              0{i + 1}
            </span>
            <span className="relative mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-800 ring-1 ring-brand-100">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="relative mb-2 text-lg font-semibold text-slate-900">{title}</h3>
            <p className="relative text-sm leading-6 text-slate-600">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Pricing() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">No surprises</p>
      <h2 className="mb-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Simple prices</h2>
      <p className="mb-8 text-slate-600">Cheaper than a cybercafé, and you don&apos;t have to leave home.</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="interactive-card rounded-xl border border-slate-200/80 bg-white p-6">
          <div className="text-3xl font-semibold">Free</div>
          <div className="mb-5 mt-1 font-semibold text-slate-600">Resize &amp; compress</div>
          <ul className="space-y-3 text-sm text-slate-600">
            {["Crop to passport shape", "Reduce to 20KB, 50KB or any limit", "Automatic requirement check", "Signature cleaner & resizer"].map((t) => (
              <li key={t} className="flex gap-2">
                <Check className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" /> {t}
              </li>
            ))}
          </ul>
        </div>
        {Object.values(PLANS).map((p) => (
          <div
            key={p.id}
            className={`interactive-card relative rounded-xl p-6 ${p.id === "daypass" ? "border border-brand-700 bg-gradient-to-br from-brand-800 to-brand-950 text-white" : "border border-slate-200/80 bg-white"}`}
          >
            {p.id === "daypass" ? (
              <span className="mb-4 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-50">
                Best for a busy day
              </span>
            ) : null}
            <div className="text-3xl font-semibold">₦{p.priceNaira}</div>
            <div className="mb-5 mt-1 font-semibold">{p.label}</div>
            <ul className={`space-y-3 text-sm ${p.id === "daypass" ? "text-brand-50" : "text-slate-600"}`}>
              {["White, red or blue background", "Print sheet with eight 35×45mm photos", `${p.aiEdits} AI edits included`, p.note].map((t) => (
                <li key={t} className="flex gap-2">
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  return (
    <section className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Good to know</p>
      <h2 className="mb-7 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Questions</h2>
      <div className="space-y-3">
        {items.map((i) => (
          <details key={i.q} className="group rounded-lg border border-slate-200/80 bg-white px-5 py-4 transition open:border-brand-200">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-900 [&::-webkit-details-marker]:hidden">
              <span>
              <span className="mr-2 text-brand-700 group-open:hidden">+</span>
              <span className="mr-2 hidden text-brand-700 group-open:inline">–</span>
              {i.q}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-brand-700 transition-transform group-open:rotate-90" aria-hidden="true" />
            </summary>
            <p className="mt-3 max-w-2xl border-t border-slate-100 pt-3 text-sm leading-6 text-slate-600">{i.a}</p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </section>
  );
}

export function PresetLinks({ exclude }: { exclude?: string }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Made for your next step</p>
      <h2 className="mb-8 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Photo tools for every portal</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRESETS.filter((p) => p.slug !== exclude).map((p) => (
          <Link
            key={p.slug}
            href={`/${p.slug}`}
            className="interactive-card rounded-lg border border-slate-200/80 bg-white p-5"
          >
            <div className="font-bold">{p.shortName}</div>
            <div className="mt-1 text-sm text-slate-600">
              {p.printSheet ? "4×6 inch print sheet" : `${p.width}×${p.height}px · up to ${p.maxKB}KB`}
            </div>
          </Link>
        ))}
        <Link
          href="/signature"
          className="interactive-card rounded-lg border border-slate-200/80 bg-white p-5"
        >
          <div className="font-bold">Signature resizer (free)</div>
          <div className="mt-1 text-sm text-slate-600">White background, 300×100px, under 20KB</div>
        </Link>
        <Link href="/reduce-image-size" className="interactive-card rounded-lg border border-slate-200/80 bg-white p-5">
          <div className="font-bold">Image size reducer (free)</div>
          <div className="mt-1 text-sm text-slate-600">Any image to 20KB, 50KB or any limit · JPG, PNG, WEBP</div>
        </Link>
      </div>
    </section>
  );
}
