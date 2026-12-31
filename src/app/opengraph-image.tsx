import { ImageResponse } from "next/og";

// The preview image shown when a link to Memento is shared.

export const alt =
  "Memento: record a meeting, get a transcript, a summary and your action items.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const bars = [
  [2, 10, 13],
  [6, 6, 17],
  [10, 3, 21],
  [14, 8, 15],
  [18, 5, 18],
  [22, 10, 13],
];

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 40,
        padding: 96,
        background: "#0a0a0a",
        color: "#fafafa",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        {/* Same mark as icon.svg, in the dark theme's colors. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 104,
            height: 104,
            borderRadius: 26,
            background: "#e5e5e5",
          }}
        >
          <svg width="64" height="64" viewBox="0 0 24 24">
            {bars.map(([x, y1, y2]) => (
              <line
                key={x}
                x1={x}
                y1={y1}
                x2={x}
                y2={y2}
                stroke="#171717"
                strokeWidth={2.4}
                strokeLinecap="round"
              />
            ))}
          </svg>
        </div>
        <div style={{ fontSize: 64, fontWeight: 600 }}>Memento</div>
      </div>
      <div style={{ fontSize: 80, fontWeight: 700, letterSpacing: -2 }}>
        Remember every meeting
      </div>
      <div style={{ fontSize: 36, color: "#a3a3a3" }}>
        Record a meeting. Get a transcript, a summary and your action items.
      </div>
    </div>,
    size,
  );
}
