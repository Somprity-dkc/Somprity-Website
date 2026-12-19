import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

const COLOR: Record<string, string> = {
  verified: "#14213d",
  awaiting: "#c8553d",
  misleading: "#a8402b",
  false: "#9b2f22",
  harmony: "#0f6e64",
};

const LABEL_BN: Record<string, string> = {
  verified: "যাচাইকৃত",
  awaiting: "যাচাই চলছে",
  misleading: "বিভ্রান্তিকর",
  false: "ভুয়া",
  harmony: "সম্প্রীতির গল্প",
};

const LABEL_EN: Record<string, string> = {
  verified: "VERIFIED",
  awaiting: "AWAITING CHECK",
  misleading: "MISLEADING",
  false: "FALSE",
  harmony: "HARMONY STORY",
};

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const lang = sp.get("lang") === "en" ? "en" : "bn";
  const status = sp.get("status") ?? "verified";
  const color = COLOR[status] ?? COLOR.verified;
  const badge = (lang === "en" ? LABEL_EN : LABEL_BN)[status] ?? (lang === "en" ? "FACT CHECK" : "তথ্য যাচাই");
  const title = (sp.get("title") ?? (lang === "en" ? "Check before you share" : "শেয়ার করার আগে যাচাই করুন")).slice(0, 120);
  const district = (sp.get("district") ?? "").slice(0, 40);
  const month = (sp.get("month") ?? "").slice(0, 30);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f6eddd",
          padding: "56px 68px",
          fontFamily: "sans-serif",
          borderTop: `12px solid ${color}`,
        }}
      >
        {/* Top row: brand + verdict */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 14, height: 14, borderRadius: 999, background: "#0f6e64" }} />
            <span style={{ fontSize: 30, fontWeight: 700, color: "#14213d" }}>
              {lang === "en" ? "Somprity" : "সম্প্রীতি"}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 26px",
              borderRadius: 999,
              background: color,
              color: "#fcfaf5",
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: "0.02em",
            }}
          >
            {badge}
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 54, fontWeight: 700, color: "#14213d", lineHeight: 1.25, maxWidth: 1020 }}>
            {title}
          </div>
          {(district || month) && (
            <div style={{ fontSize: 28, color: "#0f6e64", fontWeight: 600 }}>
              {[district, month].filter(Boolean).join(" · ")}
            </div>
          )}
        </div>

        {/* Gold baseline footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #c9a227",
            paddingTop: 22,
            fontSize: 24,
            color: "#43506b",
          }}
        >
          <span>{lang === "en" ? "Before you share, check." : "শেয়ার করার আগে যাচাই করুন।"}</span>
          <span style={{ color: "#14213d", fontWeight: 700 }}>somprity.com</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
