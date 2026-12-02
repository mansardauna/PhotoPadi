// Prices in kobo (₦1 = 100 kobo). Shared by the client and the server.
export const PLANS = {
  single: {
    id: "single",
    label: "5 clean photos",
    shortLabel: "5 photos",
    priceNaira: 300,
    amountKobo: 30000,
    downloads: 5,
    note: "Five downloads without the watermark: photos, signatures or print sheets. They never expire.",
    aiEdits: 5,
    validHours: 24 * 365,
  },
  daypass: {
    id: "daypass",
    label: "Daily access",
    shortLabel: "Daily access",
    priceNaira: 500,
    amountKobo: 50000,
    downloads: null,
    note: "Unlimited clean downloads for 24 hours. Great for families, cafés and retakes.",
    aiEdits: 20,
    validHours: 24,
  },
} as const;

export type PlanId = keyof typeof PLANS;

export const planForAmount = (kobo: number): PlanId | null =>
  kobo === PLANS.daypass.amountKobo ? "daypass" : kobo === PLANS.single.amountKobo ? "single" : null;
