import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { PhotoTool } from "@/components/photo-tool";
import { Faq, PresetLinks, Pricing, TrustBar } from "@/components/sections";
import { PRESETS, findPreset } from "@/lib/presets";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRESETS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const preset = findPreset(slug);
  if (!preset) return {};
  const title = `${preset.name}: make it online`;
  return {
    title,
    description: `${preset.intro.split(". ")[0]}. Free resize, or ₦300 for a clean background. Your photo stays on your phone.`,
    keywords: preset.keywords,
    alternates: { canonical: `/${preset.slug}` },
    openGraph: { title, url: `/${preset.slug}` },
  };
}

export default async function PresetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const preset = findPreset(slug);
  if (!preset) notFound();

  return (
    <>
      <section className="hero-shell relative isolate overflow-hidden border-b border-brand-100">
        <div className="hero-glow hero-glow-one" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-12 sm:px-8 sm:pb-12 sm:pt-16">
          <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-700">Made for your next application</p>
          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">{preset.name}</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-600">{preset.intro}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5 shadow-sm">
              {preset.printSheet ? "4×6 inch print sheet" : `${preset.width}×${preset.height}px`}
            </span>
            {!preset.printSheet ? <span className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5 shadow-sm">Up to {preset.maxKB}KB</span> : null}
            <span className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5 shadow-sm capitalize">{preset.background} background</span>
            <span className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5 shadow-sm">JPG</span>
          </div>
          <div className="mt-5">
            <TrustBar />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <PhotoTool initialSlug={preset.slug} />
      </section>

      <section className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-700">A few helpful tips</p>
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight text-slate-950">Tips for a photo that gets accepted</h2>
        <ul className="space-y-3">
          {preset.tips.map((t) => (
            <li key={t} className="interactive-card flex gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-sm leading-6 shadow-[0_8px_30px_-28px_rgba(15,23,42,.35)]">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" /> {t}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-slate-500">
          Requirements can change and differ between schools and years. This preset is a common, safe format. Always
          check the size and KB limit on your portal&apos;s upload page.
        </p>
      </section>

      <Faq items={preset.faq} />
      <Pricing />
      <PresetLinks exclude={preset.slug} />
    </>
  );
}
