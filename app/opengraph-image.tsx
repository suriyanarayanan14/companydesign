import { ImageResponse } from "next/og";
import { COGRISS_MARK_ARC_PATH, COGRISS_MARK_BAR_PATH } from "@/components/brand-mark";

export const alt = "Cogriss — Digital products from idea to scale";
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
          padding: "64px 76px",
          background: "#04080c",
          color: "#f3f6f5",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <svg viewBox="0 0 64 64" width="52" height="52">
            <path d={COGRISS_MARK_ARC_PATH} fill="#b7f76b" />
            <path d={COGRISS_MARK_BAR_PATH} fill="#b7f76b" />
          </svg>
          <span
            style={{
              fontSize: "40px",
              fontWeight: 700,
              letterSpacing: "-0.04em",
              color: "#ffffff",
            }}
          >
            cogriss<span style={{ color: "#b7f76b" }}>.</span>
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <span
            style={{
              fontSize: "18px",
              letterSpacing: "0.2em",
              color: "#b7f76b",
            }}
          >
            DIGITAL TRANSFORMATION & PRODUCT ENGINEERING
          </span>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "74px",
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.045em",
            }}
          >
            <span>From idea.</span>
            <span style={{ color: "#b7f76b" }}>To impact.</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #2d3b45",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#a7b5bc",
          }}
        >
          <span>Web · Mobile · AI Workflows · Product Design · Cloud & QA</span>
          <span style={{ color: "#b7f76b" }}>cogriss.com</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
