import type { Metadata } from "next";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-4 py-12 text-slate-700">
      <h1 className="text-3xl font-extrabold text-slate-900">Privacy</h1>
      <p>
        <strong>Your photos and signatures stay on your device.</strong> PhotoFit processes images inside your web
        browser. We do not upload, see or store them.
      </p>
      <p>
        To run face detection and background removal, your browser downloads open-source models from Google&apos;s
        and jsDelivr&apos;s servers. Only the model files are downloaded; your image is not sent.
      </p>
      <p>
        <strong>AI edits are optional.</strong> If you tick the consent box and apply an AI edit, a cropped copy of
        your photo and your instruction are sent to Google&apos;s Gemini API to make the edit. The edited photo comes
        straight back to your browser. PhotoFit does not store the photo or the edit. Google processes it under its
        own API terms.
      </p>
      <p>
        When you pay, Paystack processes the payment and receives your email address and payment details under its own
        privacy policy. We only receive the payment reference to confirm it was successful.
      </p>
      <p>
        <strong>Ads.</strong> Free visitors see a few ads from an advertising network. Ads run inside a sealed frame
        that cannot read this page, your photo or your account. The ad network may use cookies and see your IP address
        and browser details to show and count ads, under its own privacy policy. Signed-in users who have paid see no
        ads.
      </p>
      <p>Questions? Email {SUPPORT_EMAIL}.</p>
    </article>
  );
}
