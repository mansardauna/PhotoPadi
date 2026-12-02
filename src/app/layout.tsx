import type { Metadata, Viewport } from "next";
import { Archivo, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { PRESETS } from "@/lib/presets";
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";
import "./globals.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Archivo({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["700", "800", "900"] });

export const viewport: Viewport = { themeColor: "#1d4ed8" };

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

const NAV = [
  { href: "/", label: "Home" },
  { href: "/#portals", label: "Portals" },
  { href: "/signature", label: "Signature" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${sans.variable} ${display.variable}`}>
      <body className="min-h-screen bg-white font-sans text-slate-900">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" aria-label="PhotoPadi home">
              <Logo />
            </Link>
            <nav aria-label="Main" className="hidden items-center gap-7 text-sm text-slate-600 md:flex">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="transition-colors hover:text-slate-900">
                  {n.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <Link
                href="/signature"
                className="hidden rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 sm:inline md:hidden"
              >
                Signature
              </Link>
              <Link
                href="/#tool"
                className="whitespace-nowrap rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
              >
                Get started
              </Link>
            </div>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-10 bg-[#0B1E4A] text-white">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-10 px-4 py-12 text-sm sm:grid-cols-3">
              <div>
                <Logo light />
                <p className="mt-4 max-w-xs text-blue-100/80">
                  Passport photos and signatures for Nigerian portals. Basic tools run on your own device, and we never
                  store your photo.
                </p>
              </div>
              <div>
                <div className="mb-3 text-xs font-medium uppercase tracking-wider text-blue-300">
                  Popular tools
                </div>
                <ul className="space-y-2 text-blue-100/80">
                  {PRESETS.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/${p.slug}`} className="hover:text-white">
                        {p.shortName}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/signature" className="hover:text-white">
                      Signature resizer (free)
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <div className="mb-3 text-xs font-medium uppercase tracking-wider text-blue-300">Help</div>
                <ul className="space-y-2 text-blue-100/80">
                  <li>
                    <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-white">
                      {SUPPORT_EMAIL}
                    </a>
                  </li>
                  <li>
                    <Link href="/privacy" className="hover:text-white">
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="hover:text-white">
                      Terms &amp; refunds
                    </Link>
                  </li>
                </ul>
                <p className="mt-5 text-xs text-blue-200/60">
                  PhotoPadi is an independent tool and is not affiliated with JAMB, NYSC, the Nigeria Immigration
                  Service or any school.
                </p>
              </div>
            </div>
            <div className="border-t border-white/10 px-4 py-5 text-xs text-blue-200/60">
              © {new Date().getFullYear()} PhotoPadi
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
