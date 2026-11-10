import { ImageResponse } from "next/og";

export const alt = "Aarna Architects: Divine through Design";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Default Open Graph / Twitter card. Project pages use their own poster once real imagery exists.
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: "linear-gradient(160deg, #1f4a36, #0b1a14)",
          color: "#f4f1e8",
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 10, color: "#c2a15f" }}>AARNA ARCHITECTS</div>
        <div style={{ marginTop: 28, fontSize: 96, lineHeight: 1.05, fontStyle: "italic" }}>Divine through Design</div>
        <div style={{ marginTop: 36, fontSize: 28, opacity: 0.8 }}>Architecture and interiors · Hyderabad</div>
      </div>
    ),
    size,
  );
}
