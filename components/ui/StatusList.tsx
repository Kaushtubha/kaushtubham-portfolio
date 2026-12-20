"use client";

import { useEffect, useState } from "react";
import { liveProjects } from "@/content/projects";

type State = "checking" | "up" | "waking" | "down";
const LABEL: Record<State, string> = { checking: "Checking", up: "Up", waking: "Waking", down: "Down" };

export default function StatusList() {
  const [states, setStates] = useState<Record<string, State>>({});
  const [checkedAt, setCheckedAt] = useState<string>("");

  useEffect(() => {
    let alive = true;
    fetch("/api/status")
      .then((r) => r.json())
      .then((d: { results: { name: string; state: State }[]; checkedAt: string }) => {
        if (!alive) return;
        setStates(Object.fromEntries(d.results.map((r) => [r.name, r.state])));
        setCheckedAt(d.checkedAt);
      })
      .catch(() => {
        if (alive) setStates(Object.fromEntries(liveProjects.map((p) => [p.name, "down" as State])));
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="status" data-reveal>
      <div className="status-head t-mono">
        <span>Live projects</span>
        <span aria-live="polite">
          {checkedAt
            ? `Checked ${new Date(checkedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
            : "Checking"}
        </span>
      </div>
      <ul>
        {liveProjects.map((p) => {
          const s: State = states[p.name] ?? "checking";
          return (
            <li key={p.name}>
              <a href={p.url} target="_blank" rel="noopener">
                {p.name}
              </a>
              <span className="status-state t-mono">
                <span className={`dot ${s}`} aria-hidden />
                {LABEL[s]}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
