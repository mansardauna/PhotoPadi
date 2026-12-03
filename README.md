# PhotoFit

Passport photos, signatures and an image size reducer for Nigerian portals (JAMB, WAEC, NECO, NYSC, Post-UTME, school portals, visas), made in the browser.

- Face detection, background removal, cropping and KB compression all run **on the user's device** (MediaPipe + canvas). Photos are never uploaded (except an AI edit the user asks for).
- Download as **JPG, JPEG, PNG or WEBP**, always kept under the portal's KB limit.
- Free: crop/resize/compress with the original background, the signature cleaner, and the general image reducer (`/reduce-image-size`, `/reduce-image-to-20kb` …).
- Paid (Paystack): **₦300 = 5 clean photos** (never expire, 5 AI edits) and **₦500 = daily access** (unlimited for 24 hours, 20 AI edits). Unlocks white/red/blue backgrounds and the 4×6 print sheet.
- **Accounts** (Supabase): sign in with an email code or Google. Purchases, photos left, daily access and AI edits are stored server-side, so they work on every device the user signs in on. `/account` shows the balance and payments.
- "Where will you use this photo?" dropdown (accessible listbox, Phosphor icons) with an on-device requirement check.
- AI edits by prompt (Google Gemini image model): lighting, shadows, colours, clothing, head covering. Requests that would change the face, skin tone, age or identity are refused (`src/lib/ai-guard.ts`).
- SEO: a landing page per preset (`src/lib/presets.ts`) and per reducer search (`src/lib/reduce-pages.ts`), WebApplication/FAQ/Breadcrumb/Organization JSON-LD, Open Graph image, sitemap and robots.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Without Supabase keys the app runs in a **local dev mode**: pay buttons unlock on this browser only, so you can test the flow. Production needs Supabase.

## Supabase setup (accounts)

1. Create a project at supabase.com. Copy the project URL, `anon` key and `service_role` key into `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`). The service role key is server-only; never expose it.
2. SQL Editor → run `supabase/schema.sql` (tables, row-level security and the `grant_purchase` / `consume_download` / `consume_ai` functions).
3. Authentication → Email: keep Email enabled. In **Email Templates → Magic Link**, include `{{ .Token }}` (and in **Confirm signup**) so users get the code, e.g. `Your PhotoFit code is {{ .Token }}`. Set up a custom SMTP sender for production.
4. Authentication → Providers → Google: enable it with a Google OAuth client ID/secret. In Google Cloud, add `https://<project>.supabase.co/auth/v1/callback` as an authorised redirect URI.
5. Authentication → URL Configuration: set Site URL to your domain and add `https://your-domain/auth/callback` (and `http://localhost:3000/auth/callback`) to Redirect URLs.

## Payments

`NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` opens Paystack Popup for the signed-in user's email. `/api/paystack/verify` checks the reference, amount and currency with `PAYSTACK_SECRET_KEY`, then records the purchase in Supabase (each reference can only be used once). Downloads call `/api/download`, which uses one credit (or none during daily access) atomically.

## AI edits

Set `GEMINI_API_KEY`. `/api/ai-edit` needs a signed-in user with AI edits left and charges one only after a successful edit. `AI_DAILY_LIMIT` is an extra cost cap per server instance.

## Add a page

- Portal preset: add to `PRESETS` in `src/lib/presets.ts`.
- Reducer/converter search page: add to `REDUCE_PAGES` in `src/lib/reduce-pages.ts`.

The page, sitemap entry and footer links are generated automatically.
