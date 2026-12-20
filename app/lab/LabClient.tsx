"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { SHOTS } from "@/components/scene/QueueScene";
import { TIMELINE } from "@/components/scene/loop";

const QueueScene = dynamic(() => import("@/components/scene/QueueScene"), { ssr: false });

// Look-development page for the 3D scene. Development only.
export default function LabClient() {
  const time = useRef(0);
  const [playing, setPlaying] = useState(true);
  const [shot, setShot] = useState<keyof typeof SHOTS>("wide");
  const [quality, setQuality] = useState<"high" | "medium">("high");
  const [t, setT] = useState(0);
  const [fps, setFps] = useState(0);
  const [heroSize, setHeroSize] = useState(false);
  useEffect(() => setHeroSize(window.location.search.includes("hero")), []);

  useEffect(() => {
    let raf = 0;
    let frames = 0;
    let last = performance.now();
    const loop = () => {
      frames++;
      const now = performance.now();
      if (now - last > 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        setT(time.current % TIMELINE.length);
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // Expose controls for scripted captures.
    (window as unknown as Record<string, unknown>).__lab = {
      setTime: (v: number) => (time.current = v),
      setShot: (s: string) => setShot(s as keyof typeof SHOTS),
      play: (p: boolean) => setPlaying(p),
      events: TIMELINE.events,
      length: TIMELINE.length,
    };
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <main style={{ position: "fixed", inset: 0, background: "#F3F5F9" }}>
      <div
        style={
          heroSize
            ? { position: "absolute", top: 0, right: 0, width: "70%", height: "70%" }
            : { position: "absolute", inset: 0 }
        }
      >
      <QueueScene time={time} playing={playing} shot={SHOTS[shot]} quality={quality} near={shot === "wide" || shot === "hero"} preserve />
      </div>
      <div
        className="t-mono"
        style={{
          position: "fixed",
          left: 16,
          bottom: 16,
          right: 16,
          display: "flex",
          gap: 12,
          alignItems: "center",
          flexWrap: "wrap",
          background: "rgba(255,255,255,.85)",
          padding: 12,
          borderRadius: 14,
          backdropFilter: "blur(8px)",
        }}
        data-lab-ui
      >
        <button onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
        {Object.keys(SHOTS).map((k) => (
          <button key={k} onClick={() => setShot(k as keyof typeof SHOTS)} style={{ fontWeight: k === shot ? 700 : 400 }}>
            {k}
          </button>
        ))}
        <button onClick={() => setQuality((q) => (q === "high" ? "medium" : "high"))}>{quality}</button>
        <input
          type="range"
          min={0}
          max={TIMELINE.length}
          step={0.01}
          value={t}
          onChange={(e) => {
            time.current = Number(e.target.value);
            setPlaying(false);
          }}
          style={{ flex: 1, minWidth: 200 }}
        />
        <span>
          {t.toFixed(2)} / {TIMELINE.length.toFixed(1)}s · {fps} fps
        </span>
      </div>
    </main>
  );
}
