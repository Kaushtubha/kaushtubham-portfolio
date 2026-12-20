"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { hero, site } from "@/content/site";
import { detectTier, type Tier } from "@/lib/tier";
import { SHOTS, storyAt, type Shot } from "@/components/scene/shots";
import { TIMELINE } from "@/components/scene/loop";

const QueueScene = dynamic(() => import("@/components/scene/QueueScene"), { ssr: false });

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Scroll ranges for the four callouts (fractions of the pinned hero), from PLAN.md section 5.
const CALLOUT_RANGES: [number, number][] = [
  [0.15, 0.35],
  [0.35, 0.5],
  [0.5, 0.72],
  [0.72, 0.9],
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const [tier, setTier] = useState<Tier | null>(null);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);
  const time = useRef(2);
  const shot = useRef<Shot>(SHOTS.hero);
  const playing = useRef(true);

  useEffect(() => {
    const t = detectTier();
    setTier(t);
    document.documentElement.dataset.tier = t;
  }, []);

  // "Launch demo workload" from the command menu replays the run from the start.
  useEffect(() => {
    const replay = () => {
      time.current = 0;
      playing.current = true;
    };
    window.addEventListener("queue:replay", replay);
    return () => window.removeEventListener("queue:replay", replay);
  }, []);

  // Pause rendering when the hero is off-screen or the tab is hidden.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    const vis = () => setInView((v) => (document.hidden ? false : v || !document.hidden));
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  // The pinned scroll story (high tier only).
  useEffect(() => {
    if (tier !== "high" || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    const L = TIMELINE.length;
    let freeT = time.current;

    const ctx = gsap.context(() => {
      const lines = el.querySelectorAll<HTMLElement>("[data-hero-line]");
      const extras = el.querySelectorAll<HTMLElement>("[data-hero-fade]");
      const callouts = gsap.utils.toArray<HTMLElement>("[data-callout]", el);
      const cut = el.querySelector<HTMLElement>("[data-hero-cut]");

      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "+=300%",
        pin: el.querySelector("[data-hero-pin]"),
        scrub: true,
        // Computed before the section floods further down, which depend on its pin spacing.
        refreshPriority: 10,
        onUpdate: (self) => {
          const p = self.progress;
          const story = storyAt(p);
          shot.current = story.shot;
          if (p < 0.015) {
            playing.current = true;
            freeT = time.current % L;
          } else {
            playing.current = false;
            const w = smooth(0.015, 0.13, p);
            time.current = freeT + (story.time - freeT) * w;
          }
          // Headline exits by line mask between 6% and 15%.
          const out = smooth(0.06, 0.15, p);
          lines.forEach((l, i) => {
            const k = smooth(0.06 + i * 0.012, 0.13 + i * 0.012, p);
            l.style.transform = `translate3d(0, ${-110 * k}%, 0)`;
          });
          extras.forEach((x) => {
            x.style.clipPath = `inset(0 0 ${100 * out}% 0)`;
            x.style.transform = `translate3d(0, ${-24 * out}px, 0)`;
          });
          // Callouts: each slides in by line mask over its range and out before the next.
          callouts.forEach((c, i) => {
            const [a, b] = CALLOUT_RANGES[i];
            const inK = smooth(a, a + 0.04, p);
            const outK = smooth(b - 0.03, b, p);
            const y = 110 * (1 - inK) - 110 * outK;
            c.querySelectorAll<HTMLElement>("[data-cl-line]").forEach((ln) => {
              ln.style.transform = `translate3d(0, ${y}%, 0)`;
            });
            c.style.visibility = inK > 0 && outK < 1 ? "visible" : "hidden";
          });
          const cutK = smooth(0.965, 0.995, p);
          if (cut) cut.style.opacity = String(cutK);
          if (p > 0.02 && p < 1) document.documentElement.style.setProperty("--nav-fg", cutK > 0.5 ? "#ffffff" : "#0A0F1F");
        },
      });
    }, el);
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [tier]);

  // Load the 3D after first paint: on desktop once the page is idle, on phones at the first touch or scroll.
  const [wake, setWake] = useState(false);
  useEffect(() => {
    if (!tier || tier === "still") return;
    const go = () => setWake(true);
    const evs = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
    evs.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    const idle = tier === "high" ? window.setTimeout(go, 1200) : 0;
    return () => {
      evs.forEach((e) => window.removeEventListener(e, go));
      if (idle) clearTimeout(idle);
    };
  }, [tier]);
  const show3D = (tier === "high" || tier === "medium") && wake;

  return (
    <section className={`hero hero-${tier ?? "init"}`} id="top" aria-labelledby="hero-title" data-hero ref={root} data-tone="paper" data-state="Pending">
      <div className="hero-pin" data-hero-pin>
        <div className="hero-scene" aria-hidden>
          <picture>
            <source srcSet="/images/hero-still-m.avif 1100w, /images/hero-still.avif 2160w" sizes="100vw" type="image/avif" />
            <source srcSet="/images/hero-still-m.webp 1100w, /images/hero-still.webp 2160w" sizes="100vw" type="image/webp" />
            <img
              src="/images/hero-still.webp"
              alt=""
              className="hero-still"
              width={2400}
              height={1500}
              decoding="async"
              fetchPriority="high"
              style={{ opacity: ready && show3D ? 0 : 1 }}
            />
          </picture>
          {show3D && (
            <div className="hero-canvas" style={{ opacity: ready ? 1 : 0 }}>
              <QueueScene
                time={time}
                shotRef={shot}
                shot={SHOTS.hero}
                playingRef={playing}
                quality={tier === "high" ? "high" : "medium"}
                active={inView}
                onReady={() => setReady(true)}
              />
            </div>
          )}
        </div>
        <p className="sr-only">
          An animated 3D model of a job scheduler: coloured job tokens are sorted by priority in a min-heap, locked to
          one worker each, processed under glass domes and placed in a completed tray. One worker stops and its job is
          returned to the queue, and one failing job is moved to a dead-letter tray.
        </p>
        <div className="wrap hero-content">
          <p className="t-mono hero-label" data-hero-fade>
            {hero.label}
          </p>
          <div className="hero-bottom">
            <h1 id="hero-title" className="t-display">
              <span className="line-mask">
                <span data-hero-line>{hero.headline[0]}</span>
              </span>
              <span className="line-mask">
                <span data-hero-line>{hero.headline[1]}</span>
              </span>
            </h1>
            <div className="hero-row" data-hero-fade>
              <p className="hero-support">{hero.support}</p>
              <div className="hero-actions">
                <a href="#work" className="btn btn-primary">
                  See the work <span className="arrow" aria-hidden>→</span>
                </a>
                <a href={site.resume} className="btn btn-secondary" target="_blank" rel="noopener">
                  Résumé (PDF)
                </a>
              </div>
            </div>
            <p className="t-mono hero-caption" data-hero-fade>
              {hero.caption}
            </p>
          </div>
        </div>
        {tier === "high" && (
          <div className="hero-callouts wrap" aria-hidden>
            {hero.callouts.map((c) => (
              <div className="hero-callout" data-callout key={c.n} style={{ visibility: "hidden" }}>
                <p className="t-mono">
                  <span className="line-mask">
                    <span data-cl-line style={{ display: "inline-block" }}>
                      {c.n} {c.tag}
                    </span>
                  </span>
                </p>
                <h2 className="t-h2">
                  <span className="line-mask">
                    <span data-cl-line style={{ display: "inline-block" }}>
                      {c.title}
                    </span>
                  </span>
                </h2>
                <p className="hero-callout-body">
                  <span className="line-mask">
                    <span data-cl-line style={{ display: "inline-block" }}>
                      {c.body}
                    </span>
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}
        <div className="hero-cut" data-hero-cut aria-hidden />
      </div>
    </section>
  );
}
