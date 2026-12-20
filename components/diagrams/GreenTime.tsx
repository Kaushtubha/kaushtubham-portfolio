"use client";

import { useState } from "react";
import { greenTimes, MAX_GREEN } from "@/lib/greenTime";

const LANES = ["North", "South", "East", "West"];

export default function GreenTime() {
  const [counts, setCounts] = useState([24, 6, 14, 2]);
  const greens = greenTimes(counts);

  return (
    <div className="diagram">
      <div style={{ display: "grid", gap: 22 }}>
        {LANES.map((lane, i) => (
          <div key={lane} style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1.3fr)", gap: 20, alignItems: "center" }}>
            <label style={{ display: "grid", gap: 8 }}>
              <span style={{ display: "flex", justifyContent: "space-between", fontWeight: 600 }}>
                <span>{lane}</span>
                <span className="t-mono" style={{ alignSelf: "center" }}>
                  {counts[i]} vehicles
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={40}
                value={counts[i]}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setCounts((c) => c.map((x, j) => (j === i ? v : x)));
                }}
                aria-label={`${lane} lane vehicle count`}
                style={{ accentColor: "var(--ink)", width: "100%" }}
              />
            </label>
            <div aria-live="polite">
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 22, letterSpacing: "-0.02em", marginBottom: 6 }}>
                <span className="t-mono" style={{ fontWeight: 500, alignSelf: "center" }}>
                  Green
                </span>
                <span>{greens[i]} s</span>
              </div>
              <div style={{ height: 14, borderRadius: 999, background: "rgba(10,15,31,.1)", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${(greens[i] / MAX_GREEN) * 100}%`,
                    height: "100%",
                    background: "var(--green)",
                    borderRadius: 999,
                    transition: "width .45s var(--ease-out)",
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="diagram-note">
        Each lane gets 120 seconds times its share of waiting vehicles, never less than 10 or more than 60. If every
        lane is empty, each gets 20 seconds. This is the rule the project’s signal service uses.
      </p>
    </div>
  );
}
