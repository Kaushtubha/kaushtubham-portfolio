"use client";

// Site-wide motion: smooth scroll, line-mask reveals, colour floods between sections,
// the job-state rail, nav colour, the "Open" cursor label and colour-flood page transitions.

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { prefersReducedMotion } from "@/lib/tier";
import { installSnap } from "@/lib/snap";

const TONE_HEX: Record<string, string> = {
  paper: "#F3F5F9",
  blue: "#2340FF",
  yellow: "#FFC31A",
  green: "#00B56A",
  pink: "#FF3D6E",
};
const ON_DARK = new Set(["blue"]);
const STATE_TONE: Record<string, string> = { Pending: "yellow", "In progress": "blue", Completed: "green" };

export default function Motion() {
  const pathname = usePathname();
  const router = useRouter();
  const lenisRef = useRef<Lenis | null>(null);
  const railDot = useRef<HTMLSpanElement>(null);
  const railLabel = useRef<HTMLSpanElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);

  // Smooth scroll (desktop, motion allowed).
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (prefersReducedMotion() || !fine) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // Anchor links go through Lenis so they glide instead of jumping.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]');
      if (!a) return;
      const id = a.getAttribute("href")!.replace(/^\/?/, "");
      if (window.location.pathname !== "/" && a.getAttribute("href")!.startsWith("/#")) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.4 });
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Per-page animations; rebuilt on every route change.
  useEffect(() => {
    const reduced = prefersReducedMotion();
    document.documentElement.dataset.navHidden = "0";
    if (!window.location.hash) window.scrollTo(0, 0);
    lenisRef.current?.scrollTo(0, { immediate: true });
    let ctx: gsap.Context | undefined;
    let splits: SplitText[] = [];
    let unsnap: (() => void) | undefined;

    const setup = () => {
      ctx = gsap.context(() => {
        const sections = gsap.utils.toArray<HTMLElement>("main [data-tone]").filter((s) => !s.closest("[data-tone] [data-tone]") && s.offsetHeight > 0);

        // --- Nav colour and rail state follow the section under them.
        const setNav = (tone: string) => {
          document.documentElement.style.setProperty("--nav-fg", ON_DARK.has(tone) ? "#ffffff" : "#0A0F1F");
          document.documentElement.dataset.navTone = tone;
        };
        const setRail = (sec: HTMLElement) => {
          const state = sec.dataset.state ?? "In progress";
          const tone = sec.dataset.tone ?? "paper";
          if (railLabel.current) railLabel.current.textContent = state;
          if (rail.current) rail.current.dataset.on = tone;
          if (railDot.current) railDot.current.style.background = TONE_HEX[STATE_TONE[state] ?? "blue"];
        };
        setNav(sections[0]?.dataset.tone ?? "paper");
        if (sections[0]) setRail(sections[0]);
        sections.forEach((sec) => {
          ScrollTrigger.create({
            trigger: sec,
            start: "top 42px",
            end: "bottom 42px",
            onToggle: (s) => s.isActive && setNav(sec.dataset.tone ?? "paper"),
          });
          ScrollTrigger.create({
            trigger: sec,
            start: "top center",
            end: "bottom center",
            onToggle: (s) => s.isActive && setRail(sec),
          });
        });

        // --- Nav hides on the way down (after the first screen) and comes back on the way up.
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (s) => {
            const hide = s.direction === 1 && s.scroll() > window.innerHeight * 0.6;
            document.documentElement.dataset.navHidden = hide ? "1" : "0";
          },
        });

        // --- Rail token rides the overall page progress.
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (s) => {
            if (railDot.current) railDot.current.style.transform = `translate3d(-50%, ${s.progress * 100}cqh, 0)`;
          },
        });

        if (reduced) return;

        // --- Colour floods: the next section grows from the rail as a circle over the pinned previous one.
        // Work out adjacent pairs before any pin wraps elements in spacers.
        const visibleSibling = (el: HTMLElement) => {
          let p = el.previousElementSibling as HTMLElement | null;
          while (p && p.offsetHeight === 0) p = p.previousElementSibling as HTMLElement | null;
          return p;
        };
        const adjacent = sections.map((s, i) => i > 0 && visibleSibling(s) === sections[i - 1]);
        sections.forEach((next, i) => {
          if (i === 0 || !adjacent[i]) return;
          const prev = sections[i - 1];
          const a = prev.dataset.tone;
          const b = next.dataset.tone;
          if (!a || !b || a === b || prev.hasAttribute("data-hero")) return; // hero → OptiQueue is a match cut
          next.style.position = "relative";
          next.style.zIndex = String(10 + i);
          ScrollTrigger.create({
            trigger: prev,
            start: () => (prev.offsetHeight > window.innerHeight ? "bottom bottom" : "top top"),
            endTrigger: next,
            end: "top top",
            pin: true,
            pinSpacing: false,
          });
          ScrollTrigger.create({
            trigger: next,
            start: "top bottom",
            end: "top top",
            scrub: true,
            onUpdate: (s) => {
              const r = next.getBoundingClientRect();
              const cx = 40;
              const cy = window.innerHeight * 0.5 - r.top;
              const max = Math.hypot(window.innerWidth, window.innerHeight) * 1.05;
              const e = s.progress < 0.5 ? 4 * s.progress ** 3 : 1 - Math.pow(-2 * s.progress + 2, 3) / 2;
              next.style.clipPath = s.progress >= 0.999 ? "none" : `circle(${e * max}px at ${cx}px ${cy}px)`;
            },
            onLeave: () => (next.style.clipPath = "none"),
          });
        });

        // --- Headings: line-mask reveals.
        // Anything already on screen when motion starts is left as it is (no flash, no delayed paint).
        const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
        gsap.utils.toArray<HTMLElement>("main [data-split]").filter(below).forEach((el) => {
          const st = new SplitText(el, { type: "lines", mask: "lines", linesClass: "split-line" });
          splits.push(st);
          gsap.from(st.lines, {
            yPercent: 110,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.06,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

        // --- Blocks: a short upward wipe (clip + rise), never a plain fade.
        const revealEls = gsap.utils.toArray<HTMLElement>("main [data-reveal]").filter(below);
        ScrollTrigger.batch(revealEls, {
          start: "top 90%",
          once: true,
          onEnter: (els) =>
            gsap.fromTo(
              els,
              { clipPath: "inset(0 0 100% 0)", y: 28 },
              { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.9, ease: "expo.out", stagger: 0.06, clearProps: "clipPath,transform" },
            ),
        });
        gsap.set(revealEls, { clipPath: "inset(0 0 100% 0)" });

        // RMSE bars grow when seen.
        gsap.utils.toArray<HTMLElement>("main [data-bar]").forEach((bar) => {
          gsap.from(bar, { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: bar, start: "top 92%", once: true } });
        });
      });
      ScrollTrigger.refresh();
      // Settle on section starts and hero story steps when scrolling stops.
      if (!reduced) unsnap = installSnap(() => lenisRef.current);
    };

    // Wait for fonts so line splits are measured with the real typeface. Motion starts after the page is
    // idle on desktops, and at the first touch or scroll on phones, so it never delays the first paint.
    let cancelled = false;
    let started = false;
    const evs = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
    const start = () => {
      if (started || cancelled) return;
      started = true;
      evs.forEach((e) => window.removeEventListener(e, start));
      requestAnimationFrame(setup);
    };
    const desktop = window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 900;
    let idle = 0;
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled) return;
      if (desktop) idle = window.setTimeout(start, 400);
      else evs.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
      // Remove the page-transition overlay once the new page is in place.
      const ov = overlay.current;
      if (ov && ov.dataset.active === "1") {
        gsap.to(ov, { opacity: 0, duration: 0.35, delay: 0.1, onComplete: () => {
          ov.dataset.active = "0";
          gsap.set(ov, { clipPath: "circle(0px at 0px 0px)", opacity: 1 });
        } });
      }
    });
    return () => {
      cancelled = true;
      clearTimeout(idle);
      unsnap?.();
      evs.forEach((e) => window.removeEventListener(e, start));
      splits.forEach((s) => s.revert());
      splits = [];
      ctx?.revert();
    };
  }, [pathname]);

  // Cursor label over [data-cursor] targets and colour-flood page transitions on [data-flood] links.
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = prefersReducedMotion();
    const cur = cursor.current;
    let x = 0;
    let y = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (cur) cur.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor]");
      if (cur) {
        cur.dataset.on = target ? "1" : "0";
        if (target) cur.firstElementChild!.textContent = target.dataset.cursor ?? "Open";
      }
    };
    if (fine && !reduced) window.addEventListener("pointermove", move, { passive: true });

    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-flood]");
      if (!a || reduced) return;
      const href = a.getAttribute("href");
      if (!href || !href.startsWith("/") || href === window.location.pathname) return;
      e.preventDefault();
      const ov = overlay.current;
      if (!ov) return router.push(href);
      ov.style.background = TONE_HEX[a.dataset.flood ?? "blue"] ?? TONE_HEX.blue;
      ov.dataset.active = "1";
      const max = Math.hypot(window.innerWidth, window.innerHeight) * 1.1;
      gsap.fromTo(
        ov,
        { clipPath: `circle(0px at ${e.clientX}px ${e.clientY}px)`, opacity: 1 },
        {
          clipPath: `circle(${max}px at ${e.clientX}px ${e.clientY}px)`,
          duration: 0.75,
          ease: "power4.inOut",
          onComplete: () => router.push(href),
        },
      );
    };
    document.addEventListener("click", click);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("click", click);
    };
  }, [router]);

  return (
    <>
      <div className="rail" ref={rail} aria-hidden>
        <span className="rail-line" />
        <span className="rail-dot" ref={railDot} />
        <span className="rail-label t-mono" ref={railLabel}>
          Pending
        </span>
      </div>
      <div className="cursor-label" ref={cursor} data-on="0" aria-hidden>
        <span>Open</span>
      </div>
      <div className="page-flood" ref={overlay} data-active="0" aria-hidden />
    </>
  );
}
