# PhotoPadi

Passport photos and signatures for Nigerian portals (school portals, Post-UTME, NYSC, visas), made in the browser.

- Face detection, background removal, cropping and KB compression all run **on the user's device** (MediaPipe + canvas). Photos are never uploaded.
- Free: crop/resize/compress with the original background, and the signature cleaner.
- Paid (Paystack): ₦300 one clean download, ₦500 24-hour pass. Unlocks white/red/blue backgrounds and the 4×6 print sheet (eight 35×45mm photos).
- SEO: one landing page per preset (`src/lib/presets.ts`), FAQ schema, sitemap and robots.

## Run locally

```bash
npm install
cp .env.example .env.local   # add Paystack test keys
npm run dev
```

Without Paystack keys, the pay buttons unlock directly in development so you can test.

## Payments

`NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` opens Paystack Popup; `/api/paystack/verify` checks the reference with `PAYSTACK_SECRET_KEY`, the amount and currency before unlocking. Unlocks are stored in the browser (localStorage). Because processing is client-side, this is a convenience lock, not DRM.

## Add a portal page

Add an entry to `PRESETS` in `src/lib/presets.ts` (slug, size, KB limit, background, intro, tips, FAQ). The page, sitemap entry and footer link are generated automatically.
