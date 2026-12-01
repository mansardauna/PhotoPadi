import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { ArrowUpRight, Camera } from "lucide-react";
import { PRESETS } from "@/lib/presets";
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";
import "./globals.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const viewport: Viewport = { themeColor: "#123f61" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Passport Photo for JAMB, NYSC & School Portals | PhotoPadi",
    template: "%s | PhotoPadi",
  },
  description:
    "Make a passport photograph for Nigerian school portals, Post-UTME, NYSC and visas in one minute. Change the background, check it against the requirements, fix it with AI and reduce it to 20KB or 50KB.",
  applicationName: SITE_NAME,
  openGraph: { type: "website", locale: "en_NG", siteName: SITE_NAME, url: SITE_URL },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={sans.variable} data-scroll-behavior="smooth">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <header className="sticky top-0 z-40 border-b border-white/70 bg-white/85 shadow-[0_4px_24px_-18px_rgba(15,23,42,.35)] backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
            <Link href="/" className="group flex items-center gap-2.5 text-lg font-extrabold tracking-tight">
              <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-brand-800 text-white shadow-md shadow-brand-900/15 transition duration-200 group-hover:-rotate-3 group-hover:scale-105">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                Photo<span className="text-brand-700">Padi</span>
              </span>
            </Link>
            <nav aria-label="Main" className="flex items-center gap-1 text-sm font-semibold sm:gap-2">
              <Link href="/#tool" className="hidden rounded-xl px-3 py-2 text-slate-600 transition hover:bg-brand-50 hover:text-brand-900 sm:inline-flex">
                Photo
              </Link>
              <Link href="/signature" className="rounded-xl px-2 py-2 text-slate-600 transition hover:bg-brand-50 hover:text-brand-900 sm:px-3">
                Signature
              </Link>
              <Link href="/passport-photo-print-sheet" className="hidden rounded-xl px-3 py-2 text-slate-600 transition hover:bg-brand-50 hover:text-brand-900 sm:inline">
                Print sheet
              </Link>
              <Link href="/#tool" className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-brand-800 px-2.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-900 sm:px-4 sm:text-sm">
                Get started <ArrowUpRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
              </Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-16 border-t border-brand-100 bg-white">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 text-sm sm:grid-cols-3 sm:px-8">
            <div>
              <div className="mb-3 text-base font-extrabold">
                Photo<span className="text-brand-700">Padi</span>
              </div>
              <p className="text-slate-600">
                Passport photos and signatures for Nigerian portals. Basic tools run on your own device, and we never
                store your photo.
              </p>
            </div>
            <div>
              <div className="mb-3 font-bold">Popular tools</div>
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
              </ul>
              <p className="mt-4 text-xs text-slate-500">
                PhotoPadi is an independent tool and is not affiliated with JAMB, NYSC, the Nigeria Immigration Service
                or any school.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
