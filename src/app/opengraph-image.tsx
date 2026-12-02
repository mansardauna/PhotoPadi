import { ImageResponse } from "next/og";

export const alt = "PhotoFit: passport photos and image size reducer for JAMB, WAEC, NYSC and school portals";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#f5f8fb", color: "#0f172a" }}>
        <div style={{ display: "flex", fontSize: 44, fontWeight: 700 }}>
          Photo<span style={{ color: "#1268a0" }}>Fit</span>
        </div>
        <div style={{ marginTop: 28, fontSize: 68, fontWeight: 700, lineHeight: 1.1, maxWidth: 1000 }}>
          Passport photos &amp; image reducer for Nigerian portals
        </div>
        <div style={{ marginTop: 28, fontSize: 32, color: "#475569" }}>JAMB · WAEC · NECO · NYSC · Post-UTME · Visa · 20KB / 50KB</div>
      </div>
    ),
    size,
  );
}
