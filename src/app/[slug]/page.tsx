import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { PhotoTool } from "@/components/photo-tool";
import { Faq, PageHero, PresetLinks, Pricing, TrustBar } from "@/components/sections";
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
      <PageHero title={preset.name} intro={preset.intro}>
        <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-slate-700">
          <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1">
            {preset.printSheet ? "4×6 inch print sheet" : `${preset.width}×${preset.height}px`}
          </span>
          {!preset.printSheet ? <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1">Up to {preset.maxKB}KB</span> : null}
          <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 capitalize">{preset.background} background</span>
          <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1">JPG</span>
        </div>
        <div className="mt-5">
          <TrustBar />
        </div>
      </PageHero>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <PhotoTool initialSlug={preset.slug} />
      </section>

      <section className="mx-auto max-w-3xl px-4 py-8">
        <h2 className="mb-4 text-2xl font-semibold tracking-tight text-slate-900">Tips for a photo that gets accepted</h2>
        <ul className="space-y-3">
          {preset.tips.map((t) => (
            <li key={t} className="flex gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" /> {t}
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
