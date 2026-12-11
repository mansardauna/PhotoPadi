import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { ArrowUpRight, Camera } from "lucide-react";
import { AccountLink } from "@/components/account-link";
import { SponsoredLink } from "@/components/ad-slot";
import { JsonLd } from "@/components/json-ld";
import { REDUCE_PAGES } from "@/lib/reduce-pages";
import { PRESETS } from "@/lib/presets";
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";
import "./globals.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const viewport: Viewport = { themeColor: "#123f61" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PhotoFit: Passport Photo & Image Size Reducer for JAMB, WAEC, NYSC",
    template: "%s | PhotoFit",
  },
  description:
    "Make a passport photograph for JAMB, WAEC, NECO, NYSC, Post-UTME, school portals and visas in one minute. Change the background to white, check it against the requirements, and reduce the image to 20KB, 50KB or any size. Free image compressor included.",
  keywords: [
    "passport photo online nigeria",
    "image size reducer",
    "reduce image to 20kb",
    "reduce image to 50kb",
    "jamb passport photograph",
    "waec passport photo",
    "neco passport photo",
    "nysc passport photo",
    "post utme passport",
    "passport photo white background",
    "resize signature 20kb",
    "compress image online",
  ],
  alternates: { canonical: "/" },
  category: "photography",
  applicationName: SITE_NAME,
  openGraph: { type: "website", locale: "en_NG", siteName: SITE_NAME, url: SITE_URL },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={sans.variable} data-scroll-behavior="smooth">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-brand-900 px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL, email: SUPPORT_EMAIL, areaServed: "NG" },
              { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: SITE_NAME, url: SITE_URL, inLanguage: "en-NG", publisher: { "@id": `${SITE_URL}/#org` } },
            ],
          }}
        />
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
            <Link href="/" aria-label="PhotoFit home" className="group flex items-center gap-2.5 text-lg font-semibold tracking-tight">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-800 text-white transition group-hover:-rotate-3">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                Photo<span className="text-brand-700">Fit</span>
              </span>
            </Link>
            <nav aria-label="Main" className="flex items-center gap-1 text-sm font-semibold sm:gap-2">
              <Link href="/#tool" className="hidden rounded-lg px-3 py-2 text-slate-600 transition hover:bg-brand-50 hover:text-brand-900 sm:inline-flex">
                Photo
              </Link>
              <Link href="/signature" className="rounded-lg px-2 py-2 text-slate-600 transition hover:bg-brand-50 hover:text-brand-900 sm:px-3">
                Signature
              </Link>
              <Link href="/passport-photo-print-sheet" className="hidden rounded-lg px-3 py-2 text-slate-600 transition hover:bg-brand-50 hover:text-brand-900 sm:inline">
                Print sheet
              </Link>
              <AccountLink />
              <Link href="/#tool" className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-brand-800 px-2.5 py-2.5 text-xs font-bold text-white transition hover:bg-brand-900 sm:px-4 sm:text-sm">
                Get started <ArrowUpRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
              </Link>
            </nav>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
        <footer className="mt-16 border-t border-brand-100 bg-white">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 text-sm sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
            <div>
              <div className="mb-3 text-base font-semibold">
                Photo<span className="text-brand-700">Fit</span>
              </div>
              <p className="text-slate-600">
                Passport photos and signatures for Nigerian portals. Basic tools run on your own device, and we never
                store your photo.
              </p>
            </div>
            <div>
              <div className="mb-3 font-bold">Passport photo tools</div>
              <ul className="space-y-2 text-slate-600">
                {PRESETS.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/${p.slug}`} className="hover:text-brand-700">
                      {p.shortName}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/signature" className="hover:text-brand-700">
                    Signature resizer (free)
                  </Link>
                </li>
              </ul>
            </div>
            <nav aria-label="Free image tools">
              <div className="mb-3 font-bold">Free image tools</div>
              <ul className="space-y-2 text-slate-600">
                {REDUCE_PAGES.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/${p.slug}`} className="hover:text-brand-700">
                      {p.h1}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <div className="mb-3 font-bold">Help</div>
              <ul className="space-y-2 text-slate-600">
                <li>
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-brand-700">
                    {SUPPORT_EMAIL}
                  </a>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-brand-700">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-brand-700">
                    Terms &amp; refunds
                  </Link>
                </li>
                <li>
                  <SponsoredLink className="hover:text-brand-700" />
                </li>
              </ul>
              <p className="mt-4 text-xs text-slate-500">
                PhotoFit is an independent tool and is not affiliated with JAMB, NYSC, the Nigeria Immigration Service
                or any school.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
