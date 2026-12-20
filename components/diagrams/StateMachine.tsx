"use client";

import { useState } from "react";

// The six job states and allowed transitions, exactly as in the OptiQueue report (Job.java state machine).
type S = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "RETRYING" | "DEAD_LETTER" | "CANCELLED";

const STATES: Record<S, { x: number; y: number; label: string; color: string; text: string; desc: string; next: S[] }> = {
  PENDING: {
    x: 110, y: 150, label: "Pending", color: "var(--yellow)", text: "var(--ink)",
    desc: "Saved in PostgreSQL and placed in the min-heap, waiting for a worker.",
    next: ["IN_PROGRESS", "CANCELLED"],
  },
  IN_PROGRESS: {
    x: 340, y: 150, label: "In progress", color: "var(--blue)", text: "#fff",
    desc: "Leased by one worker, which holds a Redis lock while it runs the job.",
    next: ["COMPLETED", "RETRYING"],
  },
  COMPLETED: {
    x: 570, y: 60, label: "Completed", color: "var(--green)", text: "var(--ink)",
    desc: "The handler finished and the result is saved. This is a final state.",
    next: [],
  },
  RETRYING: {
    x: 570, y: 240, label: "Retrying", color: "var(--surface)", text: "var(--ink)",
    desc: "The handler failed. The job waits out an exponential backoff with jitter, then goes back to pending.",
    next: ["PENDING", "DEAD_LETTER"],
  },
  DEAD_LETTER: {
    x: 340, y: 330, label: "Dead letter", color: "var(--pink)", text: "var(--ink)",
    desc: "Five retries used up. The job is set aside for manual replay instead of crashing workers.",
    next: ["PENDING"],
  },
  CANCELLED: {
    x: 110, y: 330, label: "Cancelled", color: "var(--paper)", text: "var(--ink-2)",
    desc: "Stopped by a user or admin before it ran. This is a final state.",
    next: [],
  },
};

const W = 150;
const H = 54;

function edge(a: S, b: S) {
  const A = STATES[a];
  const B = STATES[b];
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  // Trim the line to the box edges.
  const tA = Math.min(Math.abs((W / 2 + 6) / (dx || 1e-6)), Math.abs((H / 2 + 6) / (dy || 1e-6)));
  const tB = Math.min(Math.abs((W / 2 + 10) / (dx || 1e-6)), Math.abs((H / 2 + 10) / (dy || 1e-6)));
  const x1 = A.x + dx * tA;
  const y1 = A.y + dy * tA;
  const x2 = B.x - dx * tB;
  const y2 = B.y - dy * tB;
  // Curve the two-way PENDING <-> RETRYING/DEAD_LETTER paths so they don't overlap.
  const bend = a === "RETRYING" && b === "PENDING" ? -120 : a === "DEAD_LETTER" && b === "PENDING" ? 46 : 0;
  const mx = (x1 + x2) / 2 - (dy / Math.hypot(dx, dy)) * bend;
  const my = (y1 + y2) / 2 + (dx / Math.hypot(dx, dy)) * bend;
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
}

export default function StateMachine() {
  const [active, setActive] = useState<S>("IN_PROGRESS");
  const edges = (Object.keys(STATES) as S[]).flatMap((s) => STATES[s].next.map((n) => [s, n] as [S, S]));

  return (
    <div className="diagram">
      <div style={{ overflowX: "auto" }}>
        <svg viewBox="0 0 680 390" style={{ width: "100%", minWidth: 520, display: "block" }} role="group" aria-label="OptiQueue job states">
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
            </marker>
          </defs>
          {edges.map(([a, b]) => {
            const on = a === active;
            return (
              <path
                key={`${a}-${b}`}
                d={edge(a, b)}
                fill="none"
                stroke={on ? "var(--ink)" : "rgba(10,15,31,.18)"}
                strokeWidth={on ? 2.5 : 1.5}
                strokeDasharray={on ? "0" : "4 5"}
                markerEnd="url(#arr)"
                style={{ color: on ? "var(--ink)" : "rgba(10,15,31,.3)", transition: "stroke .3s" }}
              />
            );
          })}
          {(Object.keys(STATES) as S[]).map((s) => {
            const st = STATES[s];
            const on = s === active;
            const reachable = STATES[active].next.includes(s);
            return (
              <g
                key={s}
                transform={`translate(${st.x - W / 2} ${st.y - H / 2})`}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={`${st.label}. ${st.desc}`}
                onClick={() => setActive(s)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActive(s);
                  }
                }}
                style={{ cursor: "pointer", outline: "none" }}
              >
                <rect
                  width={W}
                  height={H}
                  rx={27}
                  fill={st.color}
                  stroke={on ? "var(--ink)" : reachable ? "var(--ink)" : "rgba(10,15,31,.16)"}
                  strokeWidth={on ? 3 : reachable ? 2 : 1.5}
                  strokeDasharray={reachable && !on ? "5 4" : "0"}
                  opacity={on || reachable ? 1 : 0.55}
                  style={{ transition: "opacity .3s" }}
                />
                <text
                  x={W / 2}
                  y={H / 2 + 6}
                  textAnchor="middle"
                  fill={st.text}
                  style={{ font: "700 16px var(--font-bricolage), sans-serif", opacity: on || reachable ? 1 : 0.6 }}
                >
                  {st.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="diagram-note" aria-live="polite">
        <strong>{STATES[active].label}.</strong> {STATES[active].desc}{" "}
        {STATES[active].next.length
          ? `Next: ${STATES[active].next.map((n) => STATES[n].label.toLowerCase()).join(" or ")}.`
          : ""}
      </p>
      <p className="t-mono" style={{ margin: 0, color: "var(--ink-2)" }}>
        Select a state to see where a job can go next
      </p>
    </div>
  );
}
