import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { Camera } from "lucide-react";
import { PRESETS } from "@/lib/presets";
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";
import "./globals.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const viewport: Viewport = { themeColor: "#047857" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Passport Photo for JAMB, NYSC & School Portals | PhotoPadi",
    template: "%s | PhotoPadi",
  },
  description:
    "Make a passport photograph for Nigerian school portals, Post-UTME, NYSC and visas in one minute. Change the background to white or red, crop to size and reduce to 20KB or 50KB. Your photo never leaves your phone.",
  applicationName: SITE_NAME,
  openGraph: { type: "website", locale: "en_NG", siteName: SITE_NAME, url: SITE_URL },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={sans.variable}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                Photo<span className="text-emerald-700">Padi</span>
              </span>
            </Link>
            <nav aria-label="Main" className="flex items-center gap-1 text-sm font-semibold sm:gap-4">
              <Link href="/#tool" className="rounded-lg px-2 py-1.5 hover:bg-slate-100">
                Photo
              </Link>
              <Link href="/signature" className="rounded-lg px-2 py-1.5 hover:bg-slate-100">
                Signature
              </Link>
              <Link href="/passport-photo-print-sheet" className="hidden rounded-lg px-2 py-1.5 hover:bg-slate-100 sm:inline">
                Print sheet
              </Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-16 border-t border-slate-200 bg-white">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:grid-cols-3">
            <div>
              <div className="mb-2 text-base font-extrabold">
                Photo<span className="text-emerald-700">Padi</span>
              </div>
              <p className="text-slate-600">
                Passport photos and signatures for Nigerian portals. Processed on your own device: we never see or
                store your photo.
              </p>
            </div>
            <div>
              <div className="mb-2 font-bold">Popular tools</div>
              <ul className="space-y-1.5 text-slate-600">
                {PRESETS.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/${p.slug}`} className="hover:text-emerald-700">
                      {p.shortName}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/signature" className="hover:text-emerald-700">
                    Signature resizer (free)
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <div className="mb-2 font-bold">Help</div>
              <ul className="space-y-1.5 text-slate-600">
                <li>
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-emerald-700">
                    {SUPPORT_EMAIL}
                  </a>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-emerald-700">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-emerald-700">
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
