// Source: the six technical reports in the parent folder, via FABLE_BRIEF.md section 6.
// Every figure here comes from those reports. Do not add numbers that are not in them.

export type Tone = "blue" | "yellow" | "green" | "pink";

export type Figure = { value: string; label: string; note?: string };

export type Flagship = {
  slug: string;
  name: string;
  tone: Tone;
  kicker: string;
  summary: string;
  figures: Figure[];
  dates: string;
  stack: string[];
  live: string;
  code: string;
  media: { src: string; poster?: string; kind: "image" | "video"; alt: string };
  problem: string;
  built: string[];
  results: Figure[];
  limits?: string;
  diagram: "state-machine" | "green-time" | "wipe";
};

export const flagships: Flagship[] = [
  {
    slug: "optiqueue",
    name: "OptiQueue",
    tone: "blue",
    kicker: "Distributed job scheduler · Java · Spring Boot · Redis · PostgreSQL",
    summary:
      "A job engine that sorts by deadline, locks each job to one worker, and recovers by itself when a worker crashes.",
    figures: [
      { value: "<1.2 ms", label: "dispatch" },
      { value: "10 s", label: "failover detection" },
      { value: "$0/month", label: "to run" },
    ],
    dates: "May 2026 – present",
    stack: ["Java 17", "Spring Boot", "PostgreSQL (Neon)", "Redis (Upstash)", "Docker", "GitHub Actions", "Oracle Cloud", "Render"],
    live: "https://optiqueue.onrender.com",
    code: "https://github.com/Kaushtubha/optiqueue",
    media: { src: "/media/optiqueue.webp", kind: "image", alt: "The OptiQueue dashboard running the demo workload" },
    problem:
      "Background work like sending emails, calling webhooks and building reports has to run even when a server crashes halfway through. A cron job on one machine can’t retry, can’t prioritise and can’t notice when it dies. OptiQueue is a scheduler that handles all three.",
    built: [
      "An earliest-deadline-first scheduler built on a min-heap, so the most urgent job is always dispatched next.",
      "Redis locks with an atomic Lua release, plus version checks in PostgreSQL, so a worker frozen by a long pause can never overwrite a job another worker has taken over.",
      "A heartbeat every 5 seconds and a watchdog that reclaims jobs from workers that stop reporting.",
      "Retries with exponential backoff and random jitter, and a dead-letter queue after 5 failed attempts.",
      "8+ REST endpoints with API-key auth, sliding-window rate limiting and idempotency keys, so a retried request never runs a job twice.",
      "Builds and tests in GitHub Actions, deployed in Docker to Oracle Cloud and Render.",
    ],
    results: [
      { value: "<1.2 ms", label: "Queue dispatch", note: "In-memory min-heap instead of a database query per job." },
      { value: "<8 ms", label: "Lock acquisition", note: "A Redis round trip to claim a job." },
      { value: "<18 ms", label: "Database write", note: "A committed state change in PostgreSQL." },
      { value: "10 s", label: "Failover detection", note: "From a worker going silent to its job being re-queued." },
      { value: "5", label: "Retries before quarantine", note: "Then the job moves to the dead-letter queue." },
      { value: "$0", label: "Monthly cost", note: "Runs on the free tiers of Render, Neon and Upstash." },
    ],
    diagram: "state-machine",
  },
  {
    slug: "bengaluru-traffic-ai",
    name: "BengaluruTrafficAI",
    tone: "yellow",
    kicker: "Computer vision · YOLOv8 · Flask · React · MongoDB",
    summary:
      "Traffic signals that count vehicles in each lane and hand out green time to match, instead of running on a fixed timer.",
    figures: [
      { value: "10–60 s", label: "adaptive green time" },
      { value: "4", label: "lanes tracked" },
      { value: "46", label: "automated tests" },
    ],
    dates: "Jan 2026 – Apr 2026",
    stack: ["Python", "YOLOv8n", "OpenCV", "Flask", "React 18", "Zustand", "Recharts", "MongoDB", "Vercel", "Render"],
    live: "https://bengaluru-traffic-ai.vercel.app",
    code: "https://github.com/Kaushtubha/BengaluruTrafficAI",
    media: { src: "/media/bengaluru-traffic-ai.webp", kind: "image", alt: "The BengaluruTrafficAI operations dashboard" },
    problem:
      "Signals at junctions like Silk Board and Hebbal run on fixed timers. When one approach fills up and another is empty, the timer doesn’t care, and queues grow for kilometres. This project gives each lane green time based on how many vehicles are actually waiting.",
    built: [
      "A detection pipeline using YOLOv8n and OpenCV that finds cars, motorcycles, buses and trucks in each video frame.",
      "A tracker that follows each vehicle across frames by matching overlapping boxes, used to estimate speed and catch red-light and wrong-side violations.",
      "A signal planner that splits a 120-second cycle by each lane’s share of vehicles, clamped between 10 and 60 seconds, with priority for emergency vehicles.",
      "A Random Forest that classifies congestion as low, medium, high or severe.",
      "A Flask API and a React dashboard. The public demo runs a simulation backend so it fits a 512 MB free server, using the same API as the real pipeline.",
    ],
    results: [
      { value: "10–60 s", label: "Green time per lane", note: "Proportional to waiting vehicles, never starving a lane." },
      { value: "4", label: "Approaches tracked", note: "North, south, east and west." },
      { value: "46", label: "Automated tests", note: "Signal rules, speed estimates, violations and the API." },
      { value: "50", label: "Trees in the congestion model", note: "A Random Forest voting on four congestion levels." },
    ],
    limits:
      "The congestion model is trained on synthetic data and speeds are measured in pixels, so this is a prototype, not a field-tested system.",
    diagram: "green-time",
  },
  {
    slug: "geovision",
    name: "GeoVision",
    tone: "green",
    kicker: "Satellite AI · PyTorch · FastAPI · Qdrant · React",
    summary:
      "One platform to detect objects, map land cover and spot change in satellite images, with an assistant that must cite its evidence.",
    figures: [
      { value: "0.999", label: "precision on change detection" },
      { value: "4.14 ms", label: "image search" },
      { value: "48", label: "automated tests" },
    ],
    dates: "2026",
    stack: ["Python", "PyTorch", "YOLOv8", "UNet", "OpenCLIP", "Qdrant", "FastAPI", "React 18", "TypeScript", "Tailwind CSS"],
    live: "https://geo-vision-delta.vercel.app",
    code: "https://github.com/Kaushtubha/GeoVision",
    media: { src: "/media/geovision.webp", kind: "image", alt: "The GeoVision dashboard" },
    problem:
      "Satellite images are huge, analysis tools are scattered across desktop GIS software and one-off scripts, and general AI models make things up when asked about them. GeoVision brings detection, mapping, change tracking and search into one place, and refuses to answer without evidence.",
    built: [
      "Object detection for 10 classes such as aircraft, ships and storage tanks, using YOLOv8.",
      "Land-cover mapping (buildings, woodland, water, roads) with a UNet, reporting area in square metres, hectares and square kilometres.",
      "Before-and-after change detection with a Siamese network that ignores lighting and season and finds real structural change.",
      "Text-to-image search over satellite tiles with OpenCLIP embeddings stored in Qdrant.",
      "An assistant whose every claim must cite a detection or measurement. Answers with an unverified citation are flagged.",
      "Tiled processing with smooth blending, so very large images show no seams.",
    ],
    results: [
      { value: "0.999", label: "Change-detection precision", note: "On the LEVIR-CD benchmark. Recall 0.772." },
      { value: "0.871", label: "Change-detection F1", note: "mIoU 0.873 on the same benchmark." },
      { value: "4.14 ms", label: "Image search", note: "About 242 queries per second." },
      { value: "197 ms", label: "Object detection on CPU", note: "Per image, without a GPU." },
      { value: "48", label: "Automated tests", note: "Run on every commit in CI." },
    ],
    diagram: "wipe",
  },
];

export type Secondary = {
  name: string;
  tone: Tone;
  summary: string;
  links: { label: string; href: string }[];
  media?: { src: string; alt: string };
  chart?: "rmse";
};

export const secondary: Secondary[] = [
  {
    name: "RetailIQ",
    tone: "pink",
    summary:
      "Demand forecasting that turns a sales prediction into an order quantity and a priority. CatBoost beat Random Forest and linear regression in testing (RMSE 1028 vs 1105 vs 1202).",
    links: [
      { label: "Live demo (needs sign-up)", href: "https://retail-forecast-q2qs.vercel.app/" },
      { label: "Code", href: "https://github.com/Kaushtubha/retail-forecast" },
    ],
    chart: "rmse",
  },
  {
    name: "WindLens",
    tone: "blue",
    summary:
      "Audits Great Britain’s day-ahead wind forecasts using only what a trading desk could see before the auction. It found a +1,984 MW overforecast bias in the first week of January 2026.",
    links: [{ label: "Live demo", href: "https://windlens-analytics.vercel.app" }],
    media: { src: "/media/windlens.webp", alt: "The WindLens forecast audit dashboard" },
  },
  {
    name: "Dastawez.ai",
    tone: "yellow",
    summary:
      "Document Q&A that keeps layout, tables and page positions, and cites the page for every answer.",
    links: [{ label: "Code", href: "https://github.com/Kaushtubha/dastawez.ai" }],
  },
];

export const rmse = [
  { model: "CatBoost", value: 1028.4 },
  { model: "Random Forest", value: 1105.2 },
  { model: "Linear regression", value: 1201.55 },
];

// Live projects checked by /api/status.
export const liveProjects = [
  { name: "OptiQueue", url: "https://optiqueue.onrender.com" },
  { name: "BengaluruTrafficAI", url: "https://bengaluru-traffic-ai.vercel.app" },
  { name: "GeoVision", url: "https://geo-vision-delta.vercel.app" },
  { name: "WindLens", url: "https://windlens-analytics.vercel.app" },
  { name: "RetailIQ", url: "https://retail-forecast-q2qs.vercel.app/" },
];
