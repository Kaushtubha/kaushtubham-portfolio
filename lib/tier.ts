// Picks the 3D quality tier for this device. See PLAN.md section 5, "Quality tiers".
export type Tier = "high" | "medium" | "still";

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function hasWebGL2() {
  try {
    const c = document.createElement("canvas");
    return !!c.getContext("webgl2");
  } catch {
    return false;
  }
}

export function detectTier(): Tier {
  if (typeof window === "undefined") return "still";
  const q = new URLSearchParams(window.location.search).get("tier");
  if (q === "high" || q === "medium" || q === "still") return q;
  if (prefersReducedMotion() || !hasWebGL2()) return "still";
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.innerWidth < 900;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  if (coarse || narrow || cores <= 4 || mem <= 4) return "medium";
  return "high";
}
