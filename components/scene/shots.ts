import type { V3 } from "./layout";

export type Shot = {
  pos: V3;
  target: V3;
  fov: number;
  focus: V3;
  bokeh?: number;
  range?: number;
  /** Horizontal film offset (mm) — shifts the subject sideways in frame without moving the camera. */
  offset?: number;
};

export const SHOTS: Record<string, Shot> = {
  wide: { pos: [6.9, 4.6, 11.6], target: [0.55, 1.3, 0.15], fov: 28, focus: [0.5, 1.2, 0.3], bokeh: 5, range: 4.5 },
  // The hero frame: same as wide, with the machine pushed to the right of the full-bleed canvas.
  hero: { pos: [9.6, 6.0, 16.4], target: [0.4, -0.5, 0.15], fov: 28, focus: [0.5, 1.2, 0.3], bokeh: 4, range: 6, offset: -3.2 },
  sorter: { pos: [0.6, 3.2, 5.6], target: [-1.85, 1.8, -0.4], fov: 30, focus: [-1.85, 1.8, -0.35], bokeh: 4, range: 3, offset: -10 },
  gate: { pos: [1.4, 3.0, 4.6], target: [-0.4, 2.2, -0.3], fov: 30, focus: [-0.2, 2.4, -0.3], bokeh: 4, range: 2.5, offset: -10 },
  bay: { pos: [4.0, 2.4, 3.6], target: [2.25, 1.15, -0.2], fov: 30, focus: [2.25, 1.2, -0.2], bokeh: 4.5, range: 2.5 },
  baypush: { pos: [3.0, 2.1, 2.6], target: [2.25, 1.2, -0.2], fov: 30, focus: [2.25, 1.25, -0.2], bokeh: 5, range: 1.8, offset: -9 },
  tray: { pos: [0.4, 3.0, 5.4], target: [0.3, 0.7, 1.0], fov: 36, focus: [0.3, 0.55, 1.35], bokeh: 4, range: 3.5 },
  dlq: { pos: [-0.6, 2.6, 4.4], target: [-1.6, 0.5, 1.3], fov: 32, focus: [-1.85, 0.5, 1.35], bokeh: 4.5, range: 2.2, offset: -9 },
  contact: { pos: [3.4, 2.5, 4.4], target: [2.2, 0.45, 1.3], fov: 32, focus: [2.2, 0.5, 1.35], bokeh: 4, range: 1.8 },
  showcase: { pos: [5.4, 1.5, 5.2], target: [4.25, 0.8, 1.72], fov: 30, focus: [4.25, 0.8, 1.75], bokeh: 4, range: 1.5 },
  // Final push into the showcase token's face until it fills the frame.
  dive: { pos: [4.25, 0.8, 2.25], target: [4.25, 0.8, 1.7], fov: 30, focus: [4.25, 0.8, 1.75], bokeh: 2, range: 1 },
};

/** Where the showcase token rests (front right of the plinth). */
export const SHOWCASE: V3 = [4.25, 0.8, 1.72];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function mixShot(a: Shot, b: Shot, tIn: number): Shot {
  const t = ease(Math.min(1, Math.max(0, tIn)));
  return {
    pos: lerp3(a.pos, b.pos, t),
    target: lerp3(a.target, b.target, t),
    fov: lerp(a.fov, b.fov, t),
    focus: lerp3(a.focus, b.focus, t),
    bokeh: lerp(a.bokeh ?? 3, b.bokeh ?? 3, t),
    range: lerp(a.range ?? 4, b.range ?? 4, t),
    offset: lerp(a.offset ?? 0, b.offset ?? 0, t),
  };
}

/** Scroll story: progress keys → shot and scene time. Times line up with the simulation's events. */
const STORY: { p: number; shot: Shot; t: number }[] = [
  { p: 0, shot: SHOTS.hero, t: 2.0 },
  { p: 0.15, shot: SHOTS.hero, t: 3.0 },
  { p: 0.35, shot: SHOTS.sorter, t: 6.6 },
  { p: 0.5, shot: SHOTS.gate, t: 9.4 },
  { p: 0.72, shot: SHOTS.baypush, t: 13.4 },
  { p: 0.79, shot: SHOTS.dlq, t: 19.8 },
  { p: 0.86, shot: SHOTS.dlq, t: 21.0 },
  { p: 0.93, shot: SHOTS.showcase, t: 21.6 },
  { p: 1, shot: SHOTS.dive, t: 22.0 },
];

export function storyAt(p: number): { shot: Shot; time: number } {
  const q = Math.min(1, Math.max(0, p));
  let i = 1;
  while (i < STORY.length - 1 && STORY[i].p < q) i++;
  const a = STORY[i - 1];
  const b = STORY[i];
  const u = (q - a.p) / Math.max(1e-6, b.p - a.p);
  return { shot: mixShot(a.shot, b.shot, u), time: lerp(a.t, b.t, Math.min(1, Math.max(0, u))) };
}
