import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// rendered once at build time and written into the export
export const dynamic = "force-static";
export const alt = "ApneDoctors — the connected operating layer for healthcare";

/* Generated at build time, so it ships as a static PNG with the export.
   Deliberately the same composition as the hero: near-black, the vital trace,
   the two-tone line. A shared link should look like the site. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#05080e",
          padding: "72px 80px",
          position: "relative",
        }}
      >
        {/* depth */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(90% 70% at 50% 20%, rgba(34,58,86,0.75) 0%, rgba(5,8,14,0) 70%)",
            display: "flex",
          }}
        />

        {/* mark + wordmark */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="56" height="56" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="8.5" fill="#ffffff" />
            <path
              d="M5.5 14.5h3.1l2-4.9 2.4 8.2 1.9-5.1 1.4 1.8h2.4"
              stroke="#05080e"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="21" cy="14.5" r="2.1" fill="#05080e" />
          </svg>
          <div style={{ display: "flex", fontSize: 30, color: "#ffffff", letterSpacing: -1 }}>
            ApneDoctors
          </div>
        </div>

        {/* the line */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 104,
              lineHeight: 1.02,
              letterSpacing: -5,
              color: "#ffffff",
            }}
          >
            Healthcare,
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 104,
              lineHeight: 1.02,
              letterSpacing: -5,
              color: "#6c7c90",
            }}
          >
            connected.
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 27,
              color: "#93a2b4",
              letterSpacing: -0.4,
            }}
          >
            The operating layer beneath the visit — one record, from the front
            door to the pharmacy counter.
          </div>
        </div>

        {/* the trace */}
        <svg width="1040" height="70" viewBox="0 0 1040 70" fill="none">
          <path
            d="M0,44 l60,0 q22,-14 44,0 l34,0 l16,8 l17,-30 l17,44 l17,-22 l16,2 l52,0 q31,-18 62,0 l186,0 q22,-14 44,0 l34,0 l16,8 l17,-30 l17,44 l17,-22 l16,2 l52,0 q31,-18 62,0 l186,0"
            stroke="#17b0c8"
            strokeOpacity="0.85"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    size,
  );
}
