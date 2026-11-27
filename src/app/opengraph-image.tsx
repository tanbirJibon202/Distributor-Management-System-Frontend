import { ImageResponse } from "next/og";

export const alt = "DMS — Distributor Management System";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg, #0b6e66 0%, #0f8a80 55%, #13a497 100%)", color: "white", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: "white", color: "#0f8a80", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 800 }}>D</div>
          <div style={{ fontSize: 34, fontWeight: 800 }}>DMS</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, maxWidth: 900 }}>Run distribution from route to ledger.</div>
          <div style={{ fontSize: 30, opacity: 0.85 }}>Credit ordering · Branch stock · bKash collections</div>
        </div>
      </div>
    ),
    size,
  );
}
