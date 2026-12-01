// Prices in kobo (₦1 = 100 kobo). Shared by the client and the verify API.
export const PLANS = {
  single: {
    id: "single",
    label: "One clean download",
    priceNaira: 300,
    amountKobo: 30000,
    note: "Pay once, download this photo, signature or print sheet without the watermark.",
    aiEdits: 3,
    validHours: 24,
  },
  daypass: {
    id: "daypass",
    label: "24-hour pass",
    priceNaira: 500,
    amountKobo: 50000,
    note: "Unlimited clean downloads for 24 hours. Great for families, cafés and retakes.",
    aiEdits: 15,
    validHours: 24,
  },
} as const;

export type PlanId = keyof typeof PLANS;

export const planForAmount = (kobo: number): PlanId | null =>
  kobo >= PLANS.daypass.amountKobo ? "daypass" : kobo >= PLANS.single.amountKobo ? "single" : null;
