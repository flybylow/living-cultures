import { ImageResponse } from "next/og";
import { projectOneLine, projectTitle } from "@/content/public-copy";

export const alt = `${projectTitle}. ${projectOneLine}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#f7f3ee",
          color: "#3f3128",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 4, display: "flex" }}>
          LIVING CONTAINER
        </div>
        <div
          style={{
            fontSize: 42,
            lineHeight: 1.25,
            marginTop: 28,
            width: 1040,
            display: "flex",
            flexWrap: "wrap",
          }}
        >
          {projectOneLine}
        </div>
      </div>
    ),
    { ...size },
  );
}
