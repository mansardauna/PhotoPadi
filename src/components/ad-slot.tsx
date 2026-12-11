"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAccess } from "@/lib/access";
import { AD_CODES, ADS_ENABLED } from "@/lib/ads";

// Pages where we never show ads (sign-in and account pages).
const NO_ADS = ["/login", "/account", "/auth"];

/** True when ads may show: free visitors only, never paying users, never on account pages. */
export function useShowAds() {
  const { access, loaded } = useAccess();
  const path = usePathname();
  if (!ADS_ENABLED || !loaded) return false;
  if (NO_ADS.some((p) => path.startsWith(p))) return false;
  const paying = access.canDownload || access.aiCredits > 0 || access.credits > 0;
  return !paying;
}

function frameDoc(kind: "banner" | "native") {
  const base = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base target="_blank"><style>html,body{margin:0;padding:0;background:transparent;font-family:system-ui,sans-serif;overflow:hidden}</style></head><body>`;
  if (kind === "banner") {
    const b = AD_CODES.banner160x300;
    return `${base}<script>atOptions={'key':'${b.key}','format':'iframe','height':${b.height},'width':${b.width},'params':{}};</script><script data-cfasync="false" src="${b.src}"></script></body></html>`;
  }
  const n = AD_CODES.native;
  return `${base}<script async data-cfasync="false" src="${n.src}"></script><div id="container-${n.id}"></div></body></html>`;
}

/**
 * An ad in a sandboxed frame. The ad code runs in its own isolated origin, so it
 * can't read the page, the user's photo or their account. It loads only when
 * scrolled near, and keeps its space reserved so the page doesn't jump.
 */
export function AdSlot({ kind, className = "" }: { kind: "banner" | "native"; className?: string }) {
  const show = useShowAds();
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!show || near || !ref.current) return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), {
      rootMargin: "300px",
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [show, near]);

  if (!show) return null;
  const banner = kind === "banner";
  const w = banner ? AD_CODES.banner160x300.width : undefined;
  const h = banner ? AD_CODES.banner160x300.height : 280;

  return (
    <aside aria-label="Advertisement" className={`mx-auto flex flex-col items-center ${className}`}>
      <span className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">Advertisement</span>
      <div ref={ref} style={{ width: w ?? "100%", maxWidth: banner ? undefined : 728, height: h }} className="overflow-hidden">
        {near ? (
          <iframe
            title="Advertisement"
            srcDoc={frameDoc(kind)}
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            width={w ?? "100%"}
            height={h}
            className="block border-0"
            style={{ width: w ?? "100%", height: h }}
          />
        ) : null}
      </div>
    </aside>
  );
}

/** A small text link to the sponsor's direct link, for free visitors only. */
export function SponsoredLink({ className = "" }: { className?: string }) {
  const show = useShowAds();
  if (!show) return null;
  return (
    <a href={AD_CODES.directLink} target="_blank" rel="sponsored noopener noreferrer" className={className}>
      Sponsored
    </a>
  );
}
