// Auto-settle: when the visitor stops scrolling near a section start (or a step of the hero story),
// the page glides the rest of the way and comes to rest there. Long sections can still be read freely:
// a point only pulls when the page stops within reach of it.

import type Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Hero story steps, as fractions of the pinned scroll (headline, then the four callouts).
const HERO_STEPS = [0, 0.25, 0.43, 0.61, 0.81, 0.93];

const docTop = (el: Element) => {
  // A pinned section is position: fixed while pinned; measure its spacer instead.
  const host = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
  return host.getBoundingClientRect().top + window.scrollY;
};

function collectPoints(): number[] {
  const vh = window.innerHeight;
  const pts = new Set<number>();
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  const heroPin = document.querySelector<HTMLElement>("[data-hero-pin]");
  const pinned = heroPin?.parentElement?.classList.contains("pin-spacer");
  if (hero && heroPin && pinned) {
    const start = docTop(heroPin);
    const len = heroPin.parentElement!.offsetHeight - vh;
    HERO_STEPS.forEach((p) => pts.add(Math.round(start + p * len)));
  } else if (hero) {
    pts.add(Math.round(docTop(hero)));
  }
  document.querySelectorAll<HTMLElement>("main [data-tone]").forEach((s) => {
    if (s.offsetHeight === 0 || s.hasAttribute("data-hero") || s.closest("[data-tone] [data-tone]")) return;
    const top = Math.round(docTop(s));
    pts.add(top);
    // Long sections: also rest with their end aligned to the bottom of the screen.
    if (s.offsetHeight > vh * 1.15) pts.add(Math.round(top + s.offsetHeight - vh));
  });
  const max = document.documentElement.scrollHeight - vh;
  return [...pts].map((p) => Math.min(Math.max(0, p), max)).sort((a, b) => a - b);
}

/** True when the middle of the screen is inside a long, free-reading section (taller than the screen). */
function inLongSection() {
  const vh = window.innerHeight;
  const el = document.elementFromPoint(window.innerWidth / 2, vh * 0.12)?.closest<HTMLElement>("main [data-tone]");
  if (!el) return false;
  // The pinned desktop hero is a sequence of steps; unpinned (phones) it is just a tall section.
  if (el.hasAttribute("data-hero")) return !el.querySelector("[data-hero-pin]")?.parentElement?.classList.contains("pin-spacer") && el.offsetHeight > vh * 1.15;
  return el.offsetHeight > vh * 1.15;
}

export function installSnap(getLenis: () => Lenis | null) {
  let points = collectPoints();
  let lastY = window.scrollY;
  let dir = 0;
  let timer = 0;
  let touching = false;
  let snapping = false;
  let snapTimer = 0;
  const refresh = () => (points = collectPoints());
  ScrollTrigger.addEventListener("refresh", refresh);

  const settle = () => {
    if (touching || snapping) return;
    const lenis = getLenis();
    if (lenis && (lenis.isScrolling || lenis.isLocked)) {
      timer = window.setTimeout(settle, 80);
      return;
    }
    const y = window.scrollY;
    const vh = window.innerHeight;
    let best = -1;
    let dist = Infinity;
    for (const p of points) {
      const d = Math.abs(p - y);
      if (d < dist) {
        dist = d;
        best = p;
      }
    }
    const long = inLongSection();
    // In the hero story and the full-screen panels, keep going the way the visitor was scrolling:
    // stopping part-way carries on to the next step instead of sliding back.
    if (!long && dir !== 0) {
      const ahead = dir > 0 ? points.find((p) => p > y + 2) : [...points].reverse().find((p) => p < y - 2);
      if (ahead !== undefined && Math.abs(ahead - y) <= vh * 1.3 && Math.abs(ahead - y) - dist > 4) {
        best = ahead;
        dist = Math.abs(ahead - y);
      }
    }
    // Long sections are read freely: only pull when already very close to an edge.
    const reach = long ? vh * 0.22 : vh * 1.3;
    if (best < 0 || dist < 2 || dist > reach) return;
    snapping = true;
    // Always clear the flag, even if the animation is cut short and onComplete never fires;
    // a stuck flag made the next scroll get swallowed.
    clearTimeout(snapTimer);
    const done = () => {
      clearTimeout(snapTimer);
      snapping = false;
      lastY = window.scrollY;
    };
    snapTimer = window.setTimeout(done, 1100);
    if (lenis) {
      lenis.scrollTo(best, { duration: 0.9, easing: (t) => 1 - Math.pow(1 - t, 3), onComplete: done });
    } else {
      window.scrollTo({ top: best, behavior: "smooth" });
    }
  };

  const onScroll = () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) > 1) dir = Math.sign(y - lastY);
    lastY = y;
    if (snapping) return;
    clearTimeout(timer);
    timer = window.setTimeout(settle, 160);
  };
  const touchStart = () => {
    touching = true;
    clearTimeout(timer);
  };
  const touchEnd = () => {
    touching = false;
    // Momentum keeps scrolling after the finger lifts; the scroll handler settles when it stops.
    clearTimeout(timer);
    timer = window.setTimeout(settle, 220);
  };
  // Any new input cancels an in-progress settle so the visitor is never fought. Lenis already lets a
  // new wheel take over a programmatic scroll, so only the flag is cleared: stopping Lenis here
  // threw away the visitor's own scroll.
  const interrupt = () => {
    if (!snapping) return;
    clearTimeout(snapTimer);
    snapping = false;
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("touchstart", touchStart, { passive: true });
  window.addEventListener("touchend", touchEnd, { passive: true });
  window.addEventListener("wheel", interrupt, { passive: true });
  window.addEventListener("resize", refresh);
  return () => {
    clearTimeout(timer);
    clearTimeout(snapTimer);
    ScrollTrigger.removeEventListener("refresh", refresh);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("touchstart", touchStart);
    window.removeEventListener("touchend", touchEnd);
    window.removeEventListener("wheel", interrupt);
    window.removeEventListener("resize", refresh);
  };
}
