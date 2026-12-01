import type { Metadata } from "next";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Terms & refunds", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-4 py-12 text-slate-700">
      <h1 className="text-3xl font-extrabold text-slate-900">Terms &amp; refunds</h1>
      <p>
        PhotoPadi is an independent tool and is not affiliated with JAMB, NYSC, the Nigeria Immigration Service or any
        school. Presets follow common requirements, but you are responsible for checking your portal&apos;s current
        rules before uploading.
      </p>
      <p>
        Use a real, recent photo of yourself. Don&apos;t use this tool to alter someone&apos;s identity or create
        misleading documents.
      </p>
      <p>
        <strong>Refunds:</strong> if you paid and couldn&apos;t download your photo, email {SUPPORT_EMAIL} with your
        Paystack reference within 7 days and we&apos;ll unlock it or refund you.
      </p>
    </article>
  );
}
