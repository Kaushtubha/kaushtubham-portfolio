"use client";

import { useState } from "react";

// Before/after captures from GeoVision's change-detection view. Shown only when both files exist (see page).
export default function WipeSlider({
  before = "/media/geovision-before.webp",
  after = "/media/geovision-after.webp",
  available = false,
}: {
  before?: string;
  after?: string;
  available?: boolean;
}) {
  const [pos, setPos] = useState(50);
  if (!available) {
    return (
      <div className="diagram">
        <div className="frame" style={{ aspectRatio: "16 / 10" }}>
          <img src="/media/geovision.webp" alt="GeoVision dashboard with its test scenarios, including before-and-after change detection" loading="lazy" />
        </div>
        <p className="diagram-note">
          GeoVision compares two images of the same place taken at different times and marks what was built or cleared.
          Try it in the live app with the pre-loaded Amazon rainforest or high-rise district pairs.
        </p>
      </div>
    );
  }
  return (
    <div className="diagram">
      <div className="frame" style={{ aspectRatio: "16 / 10", position: "relative", userSelect: "none" }}>
        <img src={after} alt="After: detected changes highlighted" style={{ position: "absolute", inset: 0 }} />
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src={before} alt="Before" />
        </div>
        <div aria-hidden style={{ position: "absolute", top: 0, bottom: 0, left: `${pos}%`, width: 3, background: "#fff", transform: "translateX(-50%)", boxShadow: "0 0 0 1px rgba(10,15,31,.2)" }} />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Wipe between before and after"
        style={{ width: "100%", marginTop: 18, accentColor: "var(--ink)" }}
      />
    </div>
  );
}
