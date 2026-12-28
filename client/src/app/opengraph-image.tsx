import { ImageResponse } from "next/og";

export const alt = "NEARLI — Feel closer, wherever life takes you.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #F7F3ED 0%, #FDF5F8 55%, #F2E7DC 100%)",
          color: "#302823",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              background: "#C91670",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontSize: "22px",
            }}
          >
            ♥
          </div>
          <span
            style={{
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "0.24em",
              color: "#C91670",
              fontFamily: "sans-serif",
            }}
          >
            NEARLI
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "880px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#302823",
            }}
          >
            Feel closer, wherever life takes you.
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#756356",
              fontFamily: "sans-serif",
            }}
          >
            Private two-person rooms, interactive dates, games, and shared memories.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #D8C5B3",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#756356",
            fontFamily: "sans-serif",
          }}
        >
          <span>Two people. One quiet digital space.</span>
          <span style={{ color: "#C91670", fontWeight: 600 }}>nearli-web.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
