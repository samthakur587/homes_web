import { ImageResponse } from "next/og";

export const alt = "cocoa comes home — tailoring made convenient, Bengaluru";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#F2EFE9",
          color: "#0E0E0E",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          border: "1px solid #0E0E0E",
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 4, textTransform: "uppercase" }}>Bengaluru</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, letterSpacing: -3, lineHeight: 0.9 }}>cocoa comes home</div>
          <div style={{ marginTop: 24, fontSize: 32 }}>Tailoring made convenient.</div>
        </div>
      </div>
    ),
    size,
  );
}
