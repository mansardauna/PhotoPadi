import type { OutputFormat } from "@/lib/photo";

// Free general image tools. Each page targets a common search
// ("reduce image to 20kb", "compress jpeg", "convert to jpg" ...).
export type ReducePage = {
  slug: string;
  title: string; // <title>
  h1: string;
  description: string;
  intro: string;
  keywords: string[];
  defaultKB: number;
  defaultFormat: OutputFormat;
  faq: { q: string; a: string }[];
};

const commonFaq = [
  {
    q: "Is it free?",
    a: "Yes. Reducing, compressing, resizing and converting images is free, with no watermark and no sign-up.",
  },
  {
    q: "Is my image uploaded?",
    a: "No. Everything happens in your browser on your own phone or computer. Your image never leaves your device.",
  },
  {
    q: "Will it work for JAMB, WAEC, NECO, NYSC and school portals?",
    a: "Yes. Set the KB limit your portal shows and download a JPG. If the portal also needs a passport-shaped photo with a white background, use our passport photo tool, which crops and checks it for you.",
  },
];

const kbPage = (kb: number, extra: string[]): ReducePage => ({
  slug: `reduce-image-to-${kb}kb`,
  title: `Reduce image size to ${kb}KB online (free)`,
  h1: `Reduce image size to ${kb}KB`,
  description: `Compress any photo or scan to under ${kb}KB in seconds, free. Works for JAMB, WAEC, NECO, NYSC, school portals and job forms. JPG, PNG or WEBP. Your image stays on your device.`,
  intro: `Pick a photo, passport, signature or document scan and we make it smaller than ${kb}KB while keeping it as sharp as possible. Free, no watermark, and nothing is uploaded.`,
  keywords: [
    `reduce image to ${kb}kb`,
    `compress image to ${kb}kb`,
    `resize image to ${kb}kb`,
    `convert image to ${kb}kb`,
    `reduce photo size to ${kb}kb`,
    `${kb}kb passport photo`,
    ...extra,
  ],
  defaultKB: kb,
  defaultFormat: "jpg",
  faq: [
    {
      q: `How do I reduce my picture to ${kb}KB?`,
      a: `Choose your image, leave the limit at ${kb}KB and press Download. We lower the quality step by step, then the dimensions if needed, until the file is under ${kb}KB.`,
    },
    ...commonFaq,
  ],
});

export const REDUCE_PAGES: ReducePage[] = [
  {
    slug: "reduce-image-size",
    title: "Reduce image size in KB online (free image compressor)",
    h1: "Reduce image size in KB",
    description:
      "Free image size reducer: compress a photo to 20KB, 50KB, 100KB or any KB limit, resize it and convert to JPG, PNG or WEBP. Ideal for JAMB, WAEC, NECO, NYSC, passport and school portal uploads.",
    intro:
      "Portal says your file is too large? Choose your image, type the KB limit and download a smaller copy. Free, no watermark, and your image never leaves your device.",
    keywords: [
      "reduce image size",
      "image size reducer",
      "reduce photo size in kb",
      "compress image online",
      "image compressor",
      "reduce picture size",
      "reduce image kb",
      "resize image for portal",
      "jamb image size reducer",
      "waec photo size reducer",
      "nysc photo reducer",
    ],
    defaultKB: 50,
    defaultFormat: "jpg",
    faq: commonFaq,
  },
  kbPage(20, ["jamb passport 20kb", "nysc photo 20kb", "signature 20kb"]),
  kbPage(50, ["jamb photo 50kb", "waec passport 50kb", "neco photo 50kb"]),
  kbPage(100, ["post utme photo 100kb", "school portal photo 100kb"]),
  kbPage(200, ["visa photo 200kb", "job application photo 200kb"]),
  {
    slug: "compress-jpeg",
    title: "Compress JPEG online without losing quality (free)",
    h1: "Compress JPEG / JPG",
    description:
      "Make a JPEG or JPG file smaller in KB with the best quality that fits. Free, private and fast, for passport photos, scans and portal uploads.",
    intro: "We find the highest JPEG quality that fits your size limit, so the photo stays sharp but uploads first time.",
    keywords: ["compress jpeg", "compress jpg", "jpg compressor", "reduce jpg size", "jpeg size reducer"],
    defaultKB: 100,
    defaultFormat: "jpg",
    faq: commonFaq,
  },
  {
    slug: "convert-image-to-jpg",
    title: "Convert image to JPG online: PNG, WEBP, HEIC to JPG (free)",
    h1: "Convert image to JPG",
    description:
      "Convert PNG, WEBP or iPhone photos to JPG for portals that only accept JPG, and reduce the KB at the same time. Free and private.",
    intro:
      "Many portals only accept .jpg. Choose any image, keep the format on JPG, and download a portal-ready file. You can also save as JPEG, PNG or WEBP.",
    keywords: ["convert image to jpg", "png to jpg", "webp to jpg", "heic to jpg", "change image format", "convert photo to jpeg"],
    defaultKB: 200,
    defaultFormat: "jpg",
    faq: [
      {
        q: "Can I convert an iPhone (HEIC) photo?",
        a: "Yes, if your browser can open it. Safari on iPhone and Mac can. On other browsers, share the photo as 'Most Compatible' or take a screenshot first.",
      },
      ...commonFaq,
    ],
  },
];

export const findReducePage = (slug: string) => REDUCE_PAGES.find((p) => p.slug === slug);
