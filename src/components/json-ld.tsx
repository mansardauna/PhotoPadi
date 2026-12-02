import { PLANS } from "@/lib/plans";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}

/** WebApplication + breadcrumb for a tool page. */
export function ToolJsonLd({ name, path, description, free }: { name: string; path: string; description: string; free?: boolean }) {
  const offers = free
    ? [{ "@type": "Offer", price: "0", priceCurrency: "NGN", name: "Free" }]
    : [
        { "@type": "Offer", price: "0", priceCurrency: "NGN", name: "Free resize and compress" },
        ...Object.values(PLANS).map((p) => ({ "@type": "Offer", price: String(p.priceNaira), priceCurrency: "NGN", name: p.label })),
      ];
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebApplication",
            name,
            url: `${SITE_URL}${path}`,
            description,
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Any (runs in the browser)",
            inLanguage: "en-NG",
            isAccessibleForFree: true,
            offers,
            publisher: { "@id": `${SITE_URL}/#org` },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
            ],
          },
        ],
      }}
    />
  );
}
