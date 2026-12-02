// Photo presets. Nigerian portals rarely publish one official digital spec and
// requirements change between schools and years, so every preset is a common,
// safe format and every page tells the user to confirm their portal's rule.

export type Background = "white" | "red" | "blue" | "original";

export type Rules = {
  /** Face (forehead-to-chin) height as a fraction of photo height. */
  faceHeight: [number, number];
  neutralExpression: boolean;
  plainBackground: boolean;
  /** Things we can't check automatically; shown as reminders. */
  reminders: string[];
};

export const DEFAULT_RULES: Rules = {
  faceHeight: [0.38, 0.62],
  neutralExpression: true,
  plainBackground: true,
  reminders: [
    "No glasses, caps or sunglasses (religious head coverings are fine if your whole face shows)",
    "A recent photo taken in the last 6 months",
  ],
};

export type Preset = {
  slug: string;
  icon: "school" | "exam" | "flag" | "nysc" | "plane" | "print" | "briefcase" | "student";
  rules?: Partial<Rules>;
  name: string;
  shortName: string;
  width: number; // output pixels
  height: number;
  maxKB: number;
  minKB?: number;
  background: Background;
  printSheet?: boolean;
  keywords: string[];
  intro: string;
  tips: string[];
  faq: { q: string; a: string }[];
};

export const BACKGROUNDS: Record<Exclude<Background, "original">, { label: string; hex: string }> = {
  white: { label: "White", hex: "#FFFFFF" },
  red: { label: "Red", hex: "#C8102E" },
  blue: { label: "Light blue", hex: "#CFE3F7" },
};

const commonFaq = [
  {
    q: "Does my photo get uploaded to your server?",
    a: "No. Cropping, background change, compression and the requirement check happen inside your browser, on your own phone or computer. If you choose an AI edit, that photo is sent to Google's AI to make the edit, and we don't store it.",
  },
  {
    q: "What if my portal asks for a different size?",
    a: "Use the custom size option to set the exact width, height and maximum KB your portal shows on its upload page.",
  },
];

export const PRESETS: Preset[] = [
  {
    slug: "university-portal-passport-20kb",
    icon: "school",
    name: "University portal passport photo (20KB, white background)",
    shortName: "University portal · 20KB",
    width: 413,
    height: 531,
    maxKB: 20,
    background: "white",
    keywords: [
      "reduce passport photo to 20kb",
      "school portal passport photograph",
      "passport photo white background 20kb",
    ],
    intro:
      "Many Nigerian university and polytechnic portals ask for a passport photograph on a white background, no bigger than about 20KB. This preset makes a 35×45 passport-shaped photo and squeezes it under 20KB without making your face blurry.",
    tips: [
      "Face the camera directly, with good light on your face.",
      "Remove glasses and caps. Religious head coverings are usually allowed if your face is fully visible.",
      "Wear dark or coloured clothes so you stand out from the white background.",
    ],
    faq: [
      {
        q: "Why does my school portal reject my photo?",
        a: "Usually the file is too large (over the KB limit), the wrong shape, or not a JPG. This tool fixes all three.",
      },
      ...commonFaq,
    ],
  },
  {
    slug: "post-utme-passport-photo",
    icon: "student",
    name: "Post-UTME screening passport photo (under 50KB)",
    shortName: "Post-UTME · 50KB",
    width: 350,
    height: 450,
    maxKB: 50,
    background: "white",
    keywords: [
      "post utme passport photograph size",
      "post utme passport upload",
      "resize passport for screening",
    ],
    intro:
      "Post-UTME and screening forms usually want a recent passport photograph as a small JPG. This preset makes a clean 35×45 photo on a white background under 50KB, which suits most screening portals.",
    tips: [
      "Check your school's screening instructions: some ask for a red background or a smaller file.",
      "Use a recent photo. Old or edited photos can get you disqualified at screening.",
    ],
    faq: commonFaq,
  },
  {
    slug: "jamb-passport-photograph",
    icon: "exam",
    name: "JAMB passport photograph (UTME & Direct Entry)",
    shortName: "JAMB · UTME / DE",
    width: 413,
    height: 531,
    maxKB: 50,
    background: "white",
    keywords: [
      "jamb passport photograph size",
      "jamb passport photo requirements",
      "jamb registration passport",
      "utme passport photograph",
      "jamb passport white background",
    ],
    intro:
      "Your JAMB photo is captured at the CBT centre during registration, but you still need clear passport photographs: printed copies to take along, and digital copies for school forms and portals after JAMB. This makes a white-background 35×45 photo, as a small file or a print sheet.",
    tips: [
      "JAMB centres expect a recent photo with your face clearly visible, no glasses or caps.",
      "Religious head coverings are allowed if your whole face shows.",
      "Need printed copies? Choose 'Print sheet 35×45mm' and print at any business centre.",
    ],
    faq: [
      {
        q: "What size is a JAMB passport photograph?",
        a: "A standard passport photograph is 35mm × 45mm with a plain white background. For digital uploads after JAMB, schools usually ask for a small JPG, often under 50KB. Always follow the exact size shown on the portal you're using.",
      },
      {
        q: "Does JAMB accept photos I upload myself?",
        a: "JAMB captures your photo at the CBT centre. Use this tool for the printed photos you take along and for school portals and forms that ask you to upload one.",
      },
      ...commonFaq,
    ],
  },
  {
    slug: "waec-neco-passport-photo",
    icon: "student",
    name: "WAEC and NECO passport photograph",
    shortName: "WAEC / NECO",
    width: 413,
    height: 531,
    maxKB: 50,
    background: "white",
    keywords: [
      "waec passport photograph size",
      "waec gce passport photo",
      "neco passport photograph",
      "waec registration passport white background",
      "reduce passport photo for waec",
    ],
    intro:
      "WAEC and NECO registration, including private candidates (GCE), need a clear, recent passport photograph on a white background. This makes a 35×45 passport photo as a small JPG, ready to upload or print.",
    tips: [
      "Use a recent photo: the same face will be checked on exam day.",
      "No glasses, caps or heavy filters. Religious head coverings are fine if your whole face shows.",
      "If your centre asks for printed copies, use the 'Print sheet 35×45mm' option.",
    ],
    faq: [
      {
        q: "What size passport photo does WAEC need?",
        a: "A standard 35×45mm passport photograph on a white background. For online registration, a small JPG (often under 50KB) is usually accepted. Check the size your centre or portal shows.",
      },
      ...commonFaq,
    ],
  },
  {
    slug: "red-background-passport-photo",
    icon: "flag",
    name: "Red background passport photo",
    shortName: "Red background",
    width: 413,
    height: 531,
    maxKB: 50,
    background: "red",
    keywords: [
      "red background passport photo",
      "change passport background to red",
      "passport photograph red background online",
    ],
    intro:
      "Some schools and organisations ask for a passport photograph on a red background. Upload any clear selfie and this tool replaces the background with a solid red and crops it to passport shape.",
    tips: [
      "Avoid red clothing, or it will blend into the background.",
      "Stand away from the wall so there are no strong shadows behind you.",
    ],
    faq: commonFaq,
  },
  {
    slug: "nysc-portal-passport-photo",
    icon: "nysc",
    name: "NYSC portal passport photo",
    shortName: "NYSC portal",
    width: 413,
    height: 531,
    maxKB: 100,
    background: "white",
    rules: {
      reminders: [
        "No glasses or caps (religious head coverings are fine if your whole face shows)",
        "Use your real, recent face: it is used to identify you at camp",
      ],
    },
    keywords: [
      "nysc passport photograph size",
      "nysc portal passport upload",
      "nysc passport photo white background",
    ],
    intro:
      "Prospective corps members need a clear passport photograph for the NYSC portal and for documents at camp. This preset makes a white-background 35×45 photo as a small JPG. Always follow the size shown on the NYSC upload page if it differs.",
    tips: [
      "Use your real, recent face: the photo is used for identification at camp.",
      "If the portal shows a KB limit, set it in the custom option before downloading.",
    ],
    faq: commonFaq,
  },
  {
    slug: "nigeria-visa-photo",
    icon: "plane",
    name: "Nigeria visa photo (350×450)",
    shortName: "Nigeria visa",
    width: 350,
    height: 450,
    maxKB: 200,
    background: "white",
    keywords: ["nigeria visa photo size", "nigerian visa photo 350x450", "nigeria e-visa photo"],
    intro:
      "Nigeria visa applications commonly use a 350×450 pixel photo on a plain white background. This preset produces exactly that size as a JPG.",
    tips: ["Keep a neutral expression with both eyes open.", "No glasses, and no shadows on your face."],
    faq: commonFaq,
  },
  {
    slug: "cv-job-application-photo",
    icon: "briefcase",
    name: "Professional photo for CV and job applications",
    shortName: "CV / job application",
    width: 600,
    height: 600,
    maxKB: 200,
    background: "white",
    rules: {
      faceHeight: [0.3, 0.55],
      neutralExpression: false,
      reminders: ["Wear what you would wear to the interview", "A friendly, natural smile is fine"],
    },
    keywords: ["professional photo for cv", "linkedin profile photo nigeria", "job application passport photo"],
    intro:
      "Recruiters and job portals in Nigeria often ask for a clear professional photo. This preset makes a square, well-lit headshot on a clean background, sized for CVs, LinkedIn and job application forms.",
    tips: [
      "Face a window for soft, even light.",
      "Plain, neat clothing looks more professional than busy patterns.",
    ],
    faq: commonFaq,
  },
  {
    slug: "passport-photo-print-sheet",
    icon: "print",
    name: "Printable passport photos (35×45mm sheet)",
    shortName: "Print sheet 35×45mm",
    width: 413,
    height: 531,
    maxKB: 2000,
    background: "white",
    printSheet: true,
    keywords: [
      "print passport photograph",
      "passport photo 35x45 print",
      "passport photo for jamb registration",
    ],
    intro:
      "JAMB CBT centres, embassies and many offices still ask for printed passport photographs. This makes a print-ready 4×6 inch sheet with eight 35×45mm photos you can print at any photo shop or cybercafé.",
    tips: [
      "Print on glossy photo paper at 100% scale (no 'fit to page').",
      "Cut along the light guide lines.",
    ],
    faq: [
      {
        q: "Where can I print it?",
        a: "Any photo studio, POS/cybercafé or business centre with a photo printer. Ask them to print at actual size on 4×6 inch (10×15cm) photo paper.",
      },
      ...commonFaq,
    ],
  },
];

export const findPreset = (slug: string) => PRESETS.find((p) => p.slug === slug);

export const rulesFor = (preset: Preset | null | undefined): Rules => ({ ...DEFAULT_RULES, ...(preset?.rules ?? {}) });

export const DEFAULT_PRESET = PRESETS[0];
