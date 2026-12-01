import { Check, ShieldCheck, Smartphone, Zap } from "lucide-react";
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
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-emerald-900">
      {items.map((i) => (
        <li key={i.text} className="flex items-center gap-1.5">
          <i.icon className="h-4 w-4" aria-hidden="true" /> {i.text}
        </li>
      ))}
    </ul>
  );
}

export function HowItWorks() {
  const steps = [
    ["Upload or snap", "Take a selfie against any wall, or upload a photo you already have."],
    ["We fix it", "We find your face, crop it to passport shape, change the background and shrink it to your KB limit."],
    ["Download & upload", "Download the JPG and upload it to your portal, or print the 4×6 sheet."],
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="mb-6 text-2xl font-extrabold tracking-tight sm:text-3xl">How it works</h2>
      <ol className="grid gap-4 sm:grid-cols-3">
        {steps.map(([title, text], i) => (
          <li key={title} className="rounded-3xl border border-slate-200 bg-white p-6">
            <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 font-bold text-white">
              {i + 1}
            </span>
            <h3 className="mb-1 text-lg font-bold">{title}</h3>
            <p className="text-sm text-slate-600">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Pricing() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="mb-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Simple prices</h2>
      <p className="mb-6 text-slate-600">Cheaper than a cybercafé, and you don&apos;t have to leave home.</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="text-3xl font-extrabold">Free</div>
          <div className="mb-3 font-semibold">Resize &amp; compress</div>
          <ul className="space-y-2 text-sm text-slate-600">
            {["Crop to passport shape", "Reduce to 20KB, 50KB or any limit", "Automatic requirement check", "Signature cleaner & resizer"].map((t) => (
              <li key={t} className="flex gap-2">
                <Check className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" /> {t}
              </li>
            ))}
          </ul>
        </div>
        {Object.values(PLANS).map((p) => (
          <div
            key={p.id}
            className={`rounded-3xl p-6 ${p.id === "daypass" ? "bg-emerald-700 text-white" : "border border-slate-200 bg-white"}`}
          >
            <div className="text-3xl font-extrabold">₦{p.priceNaira}</div>
            <div className="mb-3 font-semibold">{p.label}</div>
            <ul className={`space-y-2 text-sm ${p.id === "daypass" ? "text-emerald-50" : "text-slate-600"}`}>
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
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h2 className="mb-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Questions</h2>
      <div className="space-y-3">
        {items.map((i) => (
          <details key={i.q} className="group rounded-2xl border border-slate-200 bg-white px-5 py-4">
            <summary className="cursor-pointer list-none font-bold [&::-webkit-details-marker]:hidden">
              <span className="mr-2 text-emerald-700 group-open:hidden">+</span>
              <span className="mr-2 hidden text-emerald-700 group-open:inline">–</span>
              {i.q}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{i.a}</p>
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
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="mb-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Photo tools for every portal</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRESETS.filter((p) => p.slug !== exclude).map((p) => (
          <Link
            key={p.slug}
            href={`/${p.slug}`}
            className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-600 hover:shadow-sm"
          >
            <div className="font-bold">{p.shortName}</div>
            <div className="mt-1 text-sm text-slate-600">
              {p.printSheet ? "4×6 inch print sheet" : `${p.width}×${p.height}px · up to ${p.maxKB}KB`}
            </div>
          </Link>
        ))}
        <Link
          href="/signature"
          className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-600 hover:shadow-sm"
        >
          <div className="font-bold">Signature resizer (free)</div>
          <div className="mt-1 text-sm text-slate-600">White background, 300×100px, under 20KB</div>
        </Link>
      </div>
    </section>
  );
}
