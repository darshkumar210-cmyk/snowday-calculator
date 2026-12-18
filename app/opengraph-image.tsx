import { ImageResponse } from "next/og";
import { SITE_URL } from "@/lib/site";

export const alt =
  "Snowday — will you get a snow day? Free live snow day calculator.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CHIPS = ["Live hourly forecast", "9 scoring signals", "No sign-up, ever"];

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
          position: "relative",
          overflow: "hidden",
          padding: "58px 68px",
          background:
            "linear-gradient(135deg, #05142b 0%, #0a2a5a 54%, #0d63e6 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -160,
            right: -120,
            width: 520,
            height: 520,
            borderRadius: 999,
            background: "rgba(86, 197, 255, 0.2)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -220,
            left: 180,
            width: 440,
            height: 440,
            borderRadius: 999,
            background: "rgba(28, 130, 255, 0.22)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -40,
            top: 120,
            width: 10,
            height: 390,
            borderRadius: 999,
            background: "rgba(255,255,255,0.07)",
            transform: "rotate(0deg)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -40,
            top: 120,
            width: 10,
            height: 390,
            borderRadius: 999,
            background: "rgba(255,255,255,0.07)",
            transform: "rotate(60deg)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -40,
            top: 120,
            width: 10,
            height: 390,
            borderRadius: 999,
            background: "rgba(255,255,255,0.07)",
            transform: "rotate(-60deg)",
            display: "flex",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                position: "relative",
                width: 48,
                height: 48,
                borderRadius: 14,
                background: "linear-gradient(135deg, #1c82ff, #7dd3fc)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 14,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: 28,
                  height: 4,
                  borderRadius: 999,
                  background: "#ffffff",
                  display: "flex",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  width: 28,
                  height: 4,
                  borderRadius: 999,
                  background: "#ffffff",
                  transform: "rotate(60deg)",
                  display: "flex",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  width: 28,
                  height: 4,
                  borderRadius: 999,
                  background: "#ffffff",
                  transform: "rotate(-60deg)",
                  display: "flex",
                }}
              />
            </div>
            <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: -1 }}>
              snowday<span style={{ color: "#7dd3fc" }}>.</span>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.18)",
              fontSize: 18,
              fontWeight: 600,
              color: "rgba(224,242,254,0.92)",
            }}
          >
            Free snow day calculator
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flex: 1,
            position: "relative",
            paddingTop: 18,
            paddingBottom: 18,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 660,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: 3,
                color: "#7dd3fc",
              }}
            >
              LIVE FORECAST · REAL ODDS · 7-DAY OUTLOOK
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: 18,
                fontSize: 86,
                fontWeight: 800,
                lineHeight: 1.02,
                letterSpacing: -3.5,
              }}
            >
              <span>Will you get a</span>
              <span style={{ color: "#7dd3fc" }}>snow day?</span>
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 26,
                maxWidth: 600,
                fontSize: 26,
                lineHeight: 1.42,
                color: "rgba(219,234,254,0.78)",
              }}
            >
              Live local forecasts meet the way your district really makes the
              call.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: 344,
              padding: "30px 26px 26px",
              borderRadius: 36,
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            <div
              style={{
                width: 204,
                height: 204,
                borderRadius: 999,
                border: "16px solid rgba(255,255,255,0.17)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 60,
                  fontWeight: 800,
                  letterSpacing: -2,
                  lineHeight: 1,
                }}
              >
                78%
              </div>
              <div
                style={{
                  display: "flex",
                  marginTop: 8,
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: 3,
                  color: "rgba(219,234,254,0.65)",
                }}
              >
                CHANCE
              </div>
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 22,
                padding: "10px 22px",
                borderRadius: 999,
                background: "#ffffff",
                color: "#0d52bf",
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              Snow day likely
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 14,
                fontSize: 15,
                color: "rgba(219,234,254,0.58)",
              }}
            >
              Sample outlook · live forecast
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            position: "relative",
          }}
        >
          {CHIPS.map((label) => (
            <div
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                marginRight: 14,
                padding: "10px 18px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.12)",
                fontSize: 18,
                fontWeight: 600,
                color: "rgba(224,242,254,0.85)",
              }}
            >
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 999,
                  background: "#7dd3fc",
                  marginRight: 10,
                  display: "flex",
                }}
              />
              {label}
            </div>
          ))}
          <div
            style={{
              display: "flex",
              marginLeft: "auto",
              fontSize: 18,
              fontWeight: 600,
              color: "rgba(219,234,254,0.55)",
            }}
          >
            {SITE_URL.replace(/^https?:\/\//, "")}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
