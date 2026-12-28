import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#111820", borderRadius: 38 }}>
        <svg width="136" height="136" viewBox="0 0 136 136">
          <path d="M20 22h25l23 31 23-31h25L82 68l34 46H91L68 82l-23 32H20l34-46z" fill="none" stroke="#f4c400" strokeWidth="10" strokeLinejoin="round"/>
          <path d="M69 68h48l-15-14m15 14-15 14" fill="none" stroke="#f4c400" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    ),
    { ...size },
  );
}
