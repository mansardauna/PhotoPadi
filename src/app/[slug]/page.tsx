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
      <section className="border-b border-emerald-100 bg-gradient-to-b from-emerald-50 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-10">
          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{preset.name}</h1>
          <p className="mt-3 max-w-2xl text-slate-700">{preset.intro}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-white px-3 py-1 shadow-sm">
              {preset.printSheet ? "4×6 inch print sheet" : `${preset.width}×${preset.height}px`}
            </span>
            {!preset.printSheet ? <span className="rounded-full bg-white px-3 py-1 shadow-sm">Up to {preset.maxKB}KB</span> : null}
            <span className="rounded-full bg-white px-3 py-1 shadow-sm capitalize">{preset.background} background</span>
            <span className="rounded-full bg-white px-3 py-1 shadow-sm">JPG</span>
          </div>
          <div className="mt-5">
            <TrustBar />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <PhotoTool initialSlug={preset.slug} />
      </section>

      <section className="mx-auto max-w-3xl px-4 py-8">
        <h2 className="mb-4 text-2xl font-extrabold tracking-tight">Tips for a photo that gets accepted</h2>
        <ul className="space-y-3">
          {preset.tips.map((t) => (
            <li key={t} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" /> {t}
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
