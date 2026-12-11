import { AdSlot } from "@/components/ad-slot";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { ToolJsonLd } from "@/components/json-ld";
import { PhotoTool } from "@/components/photo-tool";
import { ReduceTool } from "@/components/reduce-tool";
import { Faq, PresetLinks, Pricing, TrustBar } from "@/components/sections";
import { PRESETS, findPreset } from "@/lib/presets";
import { REDUCE_PAGES, findReducePage, type ReducePage } from "@/lib/reduce-pages";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...PRESETS, ...REDUCE_PAGES].map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = findReducePage(slug);
  if (page) {
    return {
      title: page.title,
      description: page.description,
      keywords: page.keywords,
      alternates: { canonical: `/${page.slug}` },
      openGraph: { title: page.title, description: page.description, url: `/${page.slug}` },
    };
  }
  const preset = findPreset(slug);
  if (!preset) return {};
  const title = `${preset.name}: make it online`;
  const description = `${preset.intro.split(". ")[0]}. Free resize and KB reducer, or ₦300 for 5 clean photos with a new background. Your photo stays on your phone.`;
  return {
    title,
    description,
    keywords: preset.keywords,
    alternates: { canonical: `/${preset.slug}` },
    openGraph: { title, description, url: `/${preset.slug}` },
  };
}

export default async function PresetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const reducePage = findReducePage(slug);
  if (reducePage) return <ReducePageView page={reducePage} />;
  const preset = findPreset(slug);
  if (!preset) notFound();

  return (
    <>
      <ToolJsonLd name={preset.name} path={`/${preset.slug}`} description={preset.intro} />
      <section className="hero-shell relative isolate overflow-hidden border-b border-brand-100">
        <div className="hero-glow hero-glow-one" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-12 sm:px-8 sm:pb-12 sm:pt-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Made for your next application</p>
          <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">{preset.name}</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-600">{preset.intro}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5">
              {preset.printSheet ? "4×6 inch print sheet" : `${preset.width}×${preset.height}px`}
            </span>
            {!preset.printSheet ? <span className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5">Up to {preset.maxKB}KB</span> : null}
            <span className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5 capitalize">{preset.background} background</span>
            <span className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5">JPG, PNG or WEBP</span>
          </div>
          <div className="mt-5">
            <TrustBar />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <PhotoTool initialSlug={preset.slug} />
      </section>
      <AdSlot kind="native" className="px-5 pb-6 sm:px-8" />

      <section className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">A few helpful tips</p>
        <h2 className="mb-6 text-2xl font-semibold tracking-tight text-slate-950">Tips for a photo that gets accepted</h2>
        <ul className="space-y-3">
          {preset.tips.map((t) => (
            <li key={t} className="interactive-card flex gap-3 rounded-lg border border-slate-200/80 bg-white p-4 text-sm leading-6">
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
      <AdSlot kind="banner" className="py-6" />
      <Pricing />
      <PresetLinks exclude={preset.slug} />
    </>
  );
}

function ReducePageView({ page }: { page: ReducePage }) {
  return (
    <>
      <ToolJsonLd name={page.h1} path={`/${page.slug}`} description={page.description} free />
      <section className="hero-shell relative isolate overflow-hidden border-b border-brand-100">
        <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-12 sm:px-8 sm:pb-12 sm:pt-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Free image tool</p>
          <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">{page.h1}</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-600">{page.intro}</p>
          <div className="mt-5">
            <TrustBar />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14" aria-label="Image reducer">
        <ReduceTool defaultKB={page.defaultKB} defaultFormat={page.defaultFormat} />
      </section>
      <AdSlot kind="native" className="px-5 pb-6 sm:px-8" />
      <ReduceLinks exclude={page.slug} />
      <Faq items={page.faq} />
      <AdSlot kind="banner" className="py-6" />
      <PresetLinks />
    </>
  );
}

function ReduceLinks({ exclude }: { exclude?: string }) {
  return (
    <nav aria-label="More free image tools" className="mx-auto max-w-7xl px-5 sm:px-8">
      <h2 className="mb-4 text-lg font-semibold text-slate-950">More free image tools</h2>
      <ul className="flex flex-wrap gap-2 text-sm">
        {REDUCE_PAGES.filter((p) => p.slug !== exclude).map((p) => (
          <li key={p.slug}>
            <Link href={`/${p.slug}`} className="inline-block rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 hover:border-brand-400 hover:text-brand-900">
              {p.h1}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
