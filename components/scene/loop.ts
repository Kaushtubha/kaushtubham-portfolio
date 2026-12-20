// A deterministic run of OptiQueue's scheduler, pre-computed into keyframes.
// The heap logic is a real binary min-heap ordered by (priority, deadline); every swap you see is a real swap.
// sample(t) is a pure function of time, so the scroll can scrub it.

import {
  BAYS,
  CHUTE_END,
  CHUTE_TOP,
  CRADLES,
  DLQ_SLOT,
  GATE,
  TRAY_SLOTS,
  type V3,
} from "./layout";

export type Tone = "yellow" | "blue" | "green" | "pink";

type Key = {
  t: number;
  p: V3;
  flat: number; // 0 = standing (faces camera), 1 = lying in a tray
  tone: Tone;
  scale: number;
  arc: number; // arc height for the segment that ENDS at this key
  arcZ?: number; // sideways (towards camera) arc for the same segment
  ease: "io" | "in" | "out" | "land";
  roll?: boolean; // rolling down the chute
  spin?: boolean; // spinning in a bay during the segment ending here
  band?: boolean; // retry band visible
};

type Job = { id: number; priority: number; deadline: number; poison?: boolean };

const JOBS: Job[] = [
  { id: 0, priority: 3, deadline: 4 },
  { id: 1, priority: 1, deadline: 6 },
  { id: 2, priority: 4, deadline: 2 },
  { id: 3, priority: 2, deadline: 5 },
  { id: 4, priority: 2, deadline: 1 },
  { id: 5, priority: 1, deadline: 9 },
  { id: 6, priority: 3, deadline: 3 },
  { id: 7, priority: 4, deadline: 7 },
  { id: 8, priority: 2, deadline: 8 },
  { id: 9, priority: 3, deadline: 10, poison: true },
];

export const PRIORITY = Object.fromEntries(JOBS.map((j) => [j.id, j.priority])) as Record<number, number>;

const D = {
  chute: 0.42,
  toCradle: 0.42,
  swap: 0.32,
  toGate: 0.42,
  lock: 0.3,
  toBay: 0.7,
  work: 2.0,
  toTray: 0.6,
  arrivalGap: 0.38,
  crashAfter: 0.8,
  recoverAfter: 1.3, // watchdog notices
  returnTrip: 1.0,
};

export type Interval = { t0: number; t1: number };
export type Timeline = {
  length: number;
  tracks: Key[][];
  domes: Interval[][]; // per bay: dome raised
  lampOff: Interval[][]; // per bay: heartbeat stopped
  lampFlash: Interval[][]; // per bay: failing (pink flashes)
  gate: Interval[]; // ring closed
  events: { firstSwap: number; firstLock: number; crash: number; recover: number; quarantine: number };
};

function simulate(): Timeline {
  const tracks: Key[][] = JOBS.map(() => []);
  const domes: Interval[][] = [[], [], []];
  const lampOff: Interval[][] = [[], [], []];
  const lampFlash: Interval[][] = [[], [], []];
  const gate: Interval[] = [];
  const events = { firstSwap: -1, firstLock: -1, crash: -1, recover: -1, quarantine: -1 };

  const cradleOf = new Map<number, number>();
  const heap: number[] = [];
  const less = (a: number, b: number) =>
    JOBS[a].priority !== JOBS[b].priority
      ? JOBS[a].priority < JOBS[b].priority
      : JOBS[a].deadline < JOBS[b].deadline;

  const tone = new Map<number, Tone>(JOBS.map((j) => [j.id, "yellow"]));
  const band = new Map<number, boolean>();
  const last = (id: number) => tracks[id][tracks[id].length - 1];
  const key = (id: number, k: Partial<Key> & { t: number }) => {
    const prev = last(id);
    tracks[id].push({
      p: prev?.p ?? CHUTE_TOP,
      flat: prev?.flat ?? 0,
      tone: tone.get(id)!,
      scale: 1,
      arc: 0,
      ease: "io",
      band: band.get(id) ?? false,
      ...k,
    });
  };
  const hold = (id: number, t: number) => {
    const prev = last(id);
    if (prev && prev.t < t) key(id, { t, p: prev.p, flat: prev.flat });
  };

  let now = 0.2;
  let trayCount = 0;
  const queue: { id: number; at: number }[] = JOBS.map((j, i) => ({ id: j.id, at: 0.2 + i * D.arrivalGap }));
  const bayFree = [0, 0, 0];
  const bayJobs = [0, 0, 0];
  let crashed = false;
  let done = 0;

  const swap = (i: number, j: number) => {
    const a = heap[i];
    const b = heap[j];
    hold(a, now);
    hold(b, now);
    // One token swings out towards the viewer so the two never pass through each other.
    key(a, { t: now + D.swap, p: CRADLES[j], arc: 0, arcZ: 0.42 });
    key(b, { t: now + D.swap, p: CRADLES[i], arc: 0 });
    heap[i] = b;
    heap[j] = a;
    if (events.firstSwap < 0) events.firstSwap = now;
    now += D.swap + 0.04;
  };

  const insert = (id: number, at: number) => {
    // The chute roll can start before the heap is free; only the drop into the cradle needs the heap.
    const rollStart = Math.max(at, now - D.chute);
    if (!last(id)) {
      key(id, { t: rollStart - 0.3, p: [CHUTE_TOP[0] - 0.25, CHUTE_TOP[1] + 0.45, CHUTE_TOP[2]], scale: 0 });
      key(id, { t: rollStart, p: CHUTE_TOP, ease: "out" });
    } else {
      hold(id, rollStart);
    }
    key(id, { t: rollStart + D.chute, p: CHUTE_END, ease: "in", roll: true });
    now = Math.max(now, rollStart + D.chute);
    const k = heap.length;
    heap.push(id);
    key(id, { t: now + D.toCradle, p: CRADLES[k], arc: 0.38, ease: "land" });
    now += D.toCradle + 0.04;
    let i = k;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!less(heap[i], heap[parent])) break;
      swap(i, parent);
      i = parent;
    }
  };

  const dispatch = (bay: number) => {
    const id = heap[0];
    const t0 = now;
    hold(id, t0);
    key(id, { t: t0 + D.toGate, p: GATE, arc: 0.12 });
    // Lock: ring closes, token turns blue.
    gate.push({ t0: t0 + D.toGate - 0.05, t1: t0 + D.toGate + D.lock + 0.1 });
    tone.set(id, "blue");
    key(id, { t: t0 + D.toGate + D.lock, p: GATE, ease: "io" });
    if (events.firstLock < 0) events.firstLock = t0 + D.toGate;
    const leave = t0 + D.toGate + D.lock;
    const arrive = leave + D.toBay;
    domes[bay].push({ t0: leave - 0.15, t1: arrive + 0.2 });
    key(id, { t: arrive, p: BAYS[bay], arc: 0.95, ease: "land" });

    // Re-heapify: last element to the root, then sift down.
    const tail = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = tail;
      hold(tail, t0 + 0.08);
      key(tail, { t: t0 + 0.08 + D.toGate, p: CRADLES[0], arc: 0.3 });
      now = t0 + 0.12 + D.toGate;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && less(heap[l], heap[m])) m = l;
        if (r < heap.length && less(heap[r], heap[m])) m = r;
        if (m === i) break;
        swap(i, m);
        i = m;
      }
    } else {
      now = t0 + D.toGate + 0.1;
    }

    // Work in the bay.
    bayJobs[bay] += 1;
    const job = JOBS[id];
    const ws = arrive + 0.15;
    const crashHere = !crashed && bay === 1 && bayJobs[bay] >= 2 && !job.poison;

    if (crashHere) {
      crashed = true;
      const dies = ws + D.crashAfter;
      const noticed = dies + D.recoverAfter;
      events.crash = dies;
      events.recover = noticed;
      key(id, { t: dies, p: BAYS[bay], spin: true });
      hold(id, noticed);
      lampOff[bay].push({ t0: dies, t1: noticed + D.returnTrip + 0.4 });
      domes[bay].push({ t0: noticed - 0.25, t1: noticed + 0.6 });
      tone.set(id, "yellow");
      band.set(id, true);
      const back = noticed + D.returnTrip;
      key(id, { t: back, p: CHUTE_TOP, arc: 1.4, ease: "io" });
      queue.push({ id, at: back });
      queue.sort((a, b) => a.at - b.at);
      bayFree[bay] = back + 0.5;
      return;
    }

    const we = ws + D.work;
    key(id, { t: we, p: BAYS[bay], spin: true });
    if (job.poison) {
      lampFlash[bay].push({ t0: ws + 0.2, t1: we });
      tone.set(id, "pink");
      key(id, { t: we + 0.2, p: BAYS[bay] });
      domes[bay].push({ t0: we + 0.05, t1: we + 0.2 + D.toTray + 0.15 });
      key(id, { t: we + 0.2 + D.toTray + 0.2, p: DLQ_SLOT, flat: 1, arc: 1.1, ease: "land" });
      events.quarantine = we + 0.2 + D.toTray + 0.2;
      bayFree[bay] = we + 0.2 + D.toTray + 0.3;
    } else {
      tone.set(id, "green");
      key(id, { t: we + 0.15, p: BAYS[bay] });
      domes[bay].push({ t0: we, t1: we + 0.15 + D.toTray + 0.15 });
      key(id, { t: we + 0.15 + D.toTray, p: TRAY_SLOTS[trayCount++], flat: 1, arc: 0.75, ease: "land" });
      bayFree[bay] = we + 0.15 + D.toTray + 0.1;
    }
    done += 1;
  };

  let guard = 0;
  while ((done < JOBS.length || queue.length || heap.length) && guard++ < 500) {
    const freeBay = bayFree.findIndex((f) => f <= now);
    const arrivalsLeft = queue.length > 0;
    const canInsert = arrivalsLeft && queue[0].at <= now && heap.length < CRADLES.length;
    // Fill the heap a little before dispatching, so the sorting is visible.
    const wantDispatch = heap.length > 0 && freeBay >= 0 && (heap.length >= 3 || !arrivalsLeft || queue[0].at > now);
    if (wantDispatch && !(canInsert && heap.length < 3)) {
      dispatch(freeBay);
    } else if (canInsert) {
      const { id, at } = queue.shift()!;
      insert(id, at);
    } else {
      const next = Math.min(
        arrivalsLeft ? queue[0].at : Infinity,
        ...bayFree.filter((f) => f > now),
      );
      if (!isFinite(next)) break;
      now = Math.max(now + 0.01, next);
    }
  }

  const end = Math.max(...tracks.map((tr) => tr[tr.length - 1].t));
  const length = end + 1.6;
  // Clear the trays at the end of the loop so it can start again.
  for (const tr of tracks) {
    const lk = tr[tr.length - 1];
    tr.push({ ...lk, t: length - 0.9, arc: 0, ease: "io" });
    tr.push({ ...lk, t: length - 0.15, p: [lk.p[0], lk.p[1] - 0.12, lk.p[2]], scale: 0, arc: 0, ease: "in" });
  }

  return { length, tracks, domes, lampOff, lampFlash, gate, events };
}

export const TIMELINE = simulate();

// ---------- Sampling ----------

const easeIO = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeIn = (u: number) => u * u * u;
const easeOut = (u: number) => 1 - Math.pow(1 - u, 3);
// Fast approach with a small overshoot and settle: tokens land with weight.
const easeLand = (u: number) => {
  const c1 = 1.2;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};
const EASE = { io: easeIO, in: easeIn, out: easeOut, land: easeLand };

export type TokenState = {
  p: V3;
  flat: number;
  tone: Tone;
  fromTone: Tone;
  toneMix: number;
  scale: number;
  rollAngle: number;
  spin: number;
  band: boolean;
  squash: number;
};

export function sampleToken(id: number, tIn: number): TokenState {
  const tr = TIMELINE.tracks[id];
  const t = ((tIn % TIMELINE.length) + TIMELINE.length) % TIMELINE.length;
  if (t <= tr[0].t) {
    const k = tr[0];
    return { p: k.p, flat: k.flat, tone: k.tone, fromTone: k.tone, toneMix: 1, scale: 0, rollAngle: 0, spin: 0, band: false, squash: 0 };
  }
  let i = 1;
  while (i < tr.length && tr[i].t < t) i++;
  if (i >= tr.length) {
    const k = tr[tr.length - 1];
    return { p: k.p, flat: k.flat, tone: k.tone, fromTone: k.tone, toneMix: 1, scale: k.scale, rollAngle: 0, spin: 0, band: !!k.band, squash: 0 };
  }
  const a = tr[i - 1];
  const b = tr[i];
  const span = Math.max(1e-4, b.t - a.t);
  const u = Math.min(1, Math.max(0, (t - a.t) / span));
  const e = EASE[b.ease](u);
  const p: V3 = [
    a.p[0] + (b.p[0] - a.p[0]) * e,
    a.p[1] + (b.p[1] - a.p[1]) * e + Math.sin(Math.PI * Math.min(1, u)) * b.arc,
    a.p[2] + (b.p[2] - a.p[2]) * e + Math.sin(Math.PI * Math.min(1, u)) * (b.arcZ ?? 0),
  ];
  const dist = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]);
  const rollAngle = b.roll ? -(dist * e) / 0.3 : 0;
  const spin = b.spin ? (t - a.t) * 5.5 : 0;
  // A brief squash right after landing (first ~70 ms after a "land" key).
  let squash = 0;
  if (a.ease === "land" && t - a.t < 0.12) squash = Math.sin(((t - a.t) / 0.12) * Math.PI) * 0.08;
  return {
    p,
    flat: a.flat + (b.flat - a.flat) * easeIO(u),
    tone: b.tone,
    fromTone: a.tone,
    toneMix: easeIO(u),
    scale: a.scale + (b.scale - a.scale) * e,
    rollAngle,
    spin,
    band: !!(a.band || b.band),
    squash,
  };
}

const inAny = (list: Interval[], t: number) => list.some((iv) => t >= iv.t0 && t <= iv.t1);

/** 0..1 how far a bay's glass dome is raised. */
export function domeLift(bay: number, tIn: number) {
  const t = ((tIn % TIMELINE.length) + TIMELINE.length) % TIMELINE.length;
  let v = 0;
  for (const iv of TIMELINE.domes[bay]) {
    const up = Math.min(1, Math.max(0, (t - iv.t0) / 0.22));
    const down = Math.min(1, Math.max(0, (iv.t1 - t) / 0.22));
    v = Math.max(v, Math.min(up, down));
  }
  return easeIO(v);
}

/** Heartbeat lamp: returns {level 0..1, tone}. */
export function lamp(bay: number, tIn: number): { level: number; tone: "green" | "pink" | "off" } {
  const t = ((tIn % TIMELINE.length) + TIMELINE.length) % TIMELINE.length;
  if (inAny(TIMELINE.lampOff[bay], t)) return { level: 0, tone: "off" };
  const flash = TIMELINE.lampFlash[bay].find((iv) => t >= iv.t0 && t <= iv.t1);
  if (flash) {
    // Five failed attempts, five pink flashes.
    const u = (t - flash.t0) / (flash.t1 - flash.t0);
    const phase = (u * 5) % 1;
    return { level: phase < 0.45 ? 1 : 0.1, tone: "pink" };
  }
  // A steady heartbeat: two quick pulses every 1.1 s.
  const ph = (t + bay * 0.37) % 1.1;
  const pulse = Math.exp(-Math.pow((ph - 0.08) / 0.05, 2)) + 0.6 * Math.exp(-Math.pow((ph - 0.28) / 0.05, 2));
  return { level: 0.25 + 0.75 * Math.min(1, pulse), tone: "green" };
}

/** 0..1 how closed the lock ring is. */
export function gateClosed(tIn: number) {
  const t = ((tIn % TIMELINE.length) + TIMELINE.length) % TIMELINE.length;
  let v = 0;
  for (const iv of TIMELINE.gate) {
    const a = Math.min(1, Math.max(0, (t - iv.t0) / 0.14));
    const b = Math.min(1, Math.max(0, (iv.t1 - t) / 0.14));
    v = Math.max(v, Math.min(a, b));
  }
  return easeIO(v);
}
