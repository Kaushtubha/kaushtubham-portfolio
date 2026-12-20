# Kaushtubham Shukla — Portfolio

**Backends that keep running when a worker dies.**

Personal portfolio of **Kaushtubham Shukla**, a backend engineer pursuing a B.Tech in Computer Science Engineering (AI & ML specialization) at VIT Bhopal (graduating May 2027). He builds distributed job schedulers, REST APIs, and ML-backed services using Java, Spring Boot, and Python, and deploys them to production.

**Live Demo:** [https://kaushtubham-portfolio.vercel.app/](https://kaushtubham-portfolio.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3.1-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.187.0-000000?logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.5-06B6D4?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Customization](#customization)
- [Roadmap](#roadmap)
- [Contact](#contact)
- [License](#license)

---

## Overview

A light, colour-coded engineering portfolio built around an interactive 3D simulation of **OptiQueue** (a distributed job scheduler). Sections flow cleanly from the hero and callouts into full case studies, background and skills, additional projects, experience and education, achievements and certifications, and contact links.

What the site showcases:

- **Hero & 3D Simulation:** A deterministic min-heap scheduler model showing 10 jobs entering, 9 completing, and 1 being quarantined after retries.
- **Selected Work (Case Studies):** Dedicated pages at `/work/[slug]` for **OptiQueue**, **BengaluruTrafficAI**, and **GeoVision**, each with problem statement, architecture details, interactive diagrams, and measured results.
- **About & Live Status:** Engineering summary, key metrics, technical skills grouped by domain, portrait, and a live availability checker for deployed projects (`/api/status`).
- **More Projects:** Cards for **RetailIQ** (with RMSE comparison bars), **WindLens**, and **Dastawez.ai**, plus quick links to additional live apps and GitHub repositories.
- **Experience, Education & Recognition:** Internships (Vendiman, Antilabs, Infotact Solutions), GirlScript Summer of Code 2026, VIT Bhopal degree, hackathon recognition, and certifications.
- **Contact:** One-click email copy, direct `mailto:` link, résumé PDF, LinkedIn, and GitHub.

---

## Features

| Feature | Description |
| --- | --- |
| Interactive 3D Hero | React Three Fiber model of OptiQueue driven by a pre-computed binary min-heap simulation (`components/scene/loop.ts`). Adapts quality automatically (`lib/tier.ts`) and renders a still image fallback first. |
| Scroll-Linked Storytelling | GSAP ScrollTrigger + Lenis smooth scrolling scrub camera shots and job states from hero into the OptiQueue panel. Supports `?tier=high\|medium\|still` for testing. |
| Dedicated Case Studies | Statically generated routes (`/work/optiqueue`, `/work/bengaluru-traffic-ai`, `/work/geovision`) with next-project navigation and SEO metadata. |
| Interactive Diagrams | Live client-side state-machine lifecycle (`StateMachine`), adaptive signal planner (`GreenTime`), before/after wipe slider (`WipeSlider`), and RetailIQ RMSE bar chart (`RmseBars`). |
| Live Project Status API | Server route (`app/api/status/route.ts`) checks five deployed projects with an 8-second timeout and `HEAD`/`GET` fallback, cached for 60 seconds (`s-maxage=60`). |
| Command Palette (`⌘K` / `Ctrl+K`) | Keyboard-accessible navigation menu built with `cmdk` to jump to sections, open case studies, copy email, download résumé, or replay the 3D demo workload. |
| Build-Time Contrast Gate | `lib/contrast.mjs` runs automatically before `next build` and fails the build if any colour-field text pairing drops below WCAG AA (`4.5:1`). |
| Graceful Media Fallbacks | `lib/media.ts` checks for asset files in `public/media/` at render time; missing screenshots fall back to interactive diagrams instead of broken images. |
| SEO & Accessibility | Semantic landmarks, skip-to-content link, `robots.ts`, `sitemap.ts`, OpenGraph/Twitter images, and Person JSON-LD structured data. |
| Dev-Only Look-Dev Routes | `/lab` (camera/time/quality controls) and `/style` (type & colour tokens) are redirected to `/` in production, and `/api/lab-save` returns `404` outside development. |

---

## Tech Stack

| Category | Technology | Purpose |
| --- | --- | --- |
| Framework | Next.js `16.4.6` (App Router) | Routing, SSR/SSG, API routes, image & font optimization |
| UI Library | React `19.3.1` | Component architecture and interactive client islands |
| Language | TypeScript `7.0.2` (`strict: true`) | Static typing across components, content, and routes |
| 3D & Graphics | Three.js `0.187.0`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing` | 3D OptiQueue simulation, lighting, labels, and post-processing |
| Motion & Scrolling | GSAP `3.15.1`, Lenis `1.3.27` | Scroll-triggered animations, line-mask reveals, smooth scroll |
| Command Menu | `cmdk` `1.1.1` | Keyboard command palette (`⌘K` / `Ctrl+K`) |
| Styling | Tailwind CSS `4.3.5` (`@tailwindcss/postcss`), custom CSS | Design tokens, responsive 12-column grid, colour-field themes |
| Fonts | `next/font/google` (`Bricolage Grotesque`, `JetBrains Mono`) | Variable display/body typography and monospace labels |
| Quality Check | `lib/contrast.mjs` (Node.js) | Automated WCAG AA contrast validation during `npm run build` |
| Deployment | Vercel | Automated builds and deployments from `main` |

---

## Architecture

```mermaid
flowchart TD
    subgraph Data["Content & Assets"]
        C1["content/site.ts"]
        C2["content/experience.ts"]
        C3["content/projects.ts"]
        PUB["public/ (resume, images, media, certs)"]
    end

    subgraph Core["Shared Logic & 3D Engine"]
        LIB["lib/ (tier, snap, media, greenTime, contrast)"]
        SCENE["components/scene/ (loop, shots, Machine, QueueScene)"]
    end

    subgraph UI["Components"]
        SEC["components/sections/ (Hero, FlagshipPanel, Experience, Contact, ...)"]
        COMP["components/ui/ & components/diagrams/ & components/motion/"]
    end

    subgraph App["Next.js App Router"]
        HOME["app/page.tsx (/)"]
        WORK["app/work/[slug]/page.tsx"]
        STATUS["app/api/status/route.ts"]
        DEV["Dev-only: /lab, /style, /api/lab-save"]
    end

    subgraph Deploy["Build & Hosting"]
        CHK["node lib/contrast.mjs"]
        BUILD["next build"]
        VERCEL["Vercel (kaushtubham-portfolio.vercel.app)"]
    end

    C1 & C2 & C3 --> SEC
    C3 --> WORK
    C3 --> STATUS
    PUB --> HOME
    PUB --> WORK
    LIB --> SCENE
    LIB --> COMP
    LIB --> CHK
    SCENE --> SEC
    COMP --> SEC
    COMP --> WORK
    SEC --> HOME
    HOME & WORK & STATUS --> BUILD
    DEV -. "redirected / 404 in prod" .-> BUILD
    CHK --> BUILD
    BUILD --> VERCEL
```

### Folder Structure

```text
.
├── app/
│   ├── api/
│   │   ├── lab-save/route.ts      # Dev-only capture endpoint (404 in prod)
│   │   └── status/route.ts        # Live project health-check API
│   ├── lab/                       # Dev-only 3D look-development page
│   ├── style/                     # Dev-only typography & colour sheet
│   ├── work/[slug]/page.tsx       # Dynamic SSG case-study pages
│   ├── globals.css                # Design tokens, typography, tone fields
│   ├── site.css                   # Section & component styles
│   ├── layout.tsx                 # Root layout, fonts, metadata, JSON-LD
│   ├── page.tsx                   # Home page composition
│   ├── not-found.tsx              # 404 page
│   ├── robots.ts                  # robots.txt generator
│   ├── sitemap.ts                 # sitemap.xml generator
│   ├── icon.svg                   # Favicon
│   ├── opengraph-image.{png,alt.txt}
│   └── twitter-image.{png,alt.txt}
├── components/
│   ├── diagrams/                  # GreenTime, RmseBars, StateMachine, WipeSlider
│   ├── motion/                    # Lenis + GSAP Motion orchestrator
│   ├── scene/                     # 3D OptiQueue simulation, geometry & shots
│   ├── sections/                  # Page sections (Hero through Contact)
│   └── ui/                        # Nav, Palette, StatusList, MediaFrame, CopyEmail
├── content/
│   ├── experience.ts              # Internships, open source & education
│   ├── projects.ts                # Flagships, secondary projects, RMSE & live URLs
│   └── site.ts                    # Site metadata, hero copy, skills, certs, links
├── lib/
│   ├── contrast.mjs               # Build-time WCAG AA contrast checker
│   ├── greenTime.ts               # Adaptive traffic signal allocation helper
│   ├── media.ts                   # Server-side public asset existence helper
│   ├── snap.ts                    # Auto-settle scroll snapping logic
│   └── tier.ts                    # 3D quality tier detection
├── public/
│   ├── certificates/nptel-iot.pdf
│   ├── images/                    # Hero fallback stills & portrait
│   ├── media/                     # Project dashboard screenshots (.webp)
│   └── resume.pdf
├── scripts/
│   ├── capture-media.mjs          # Playwright screenshot capture helper
│   └── extract-resume-links.py    # Utility to inspect links in resume.pdf
├── next.config.ts
├── postcss.config.mjs
├── tsconfig.json
├── package.json
└── package-lock.json
```

---

## Project Structure

| Path | Purpose |
| --- | --- |
| `content/` | Single source of truth for all copy, metrics, projects, experience, and external URLs. |
| `app/page.tsx` | Assembles the home page sections in order (`Hero` → `Callouts` → `FlagshipPanel` × 3 → `Positioning` → `MoreWork` → `Experience` → `Achievements` → `Contact`). |
| `app/work/[slug]/page.tsx` | Generates static case-study pages for each flagship project with interactive diagrams and next-project navigation. |
| `app/api/status/route.ts` | Pings the five URLs in `liveProjects` and returns `up`, `waking`, or `down` status with 60-second edge caching. |
| `components/scene/` | Pure-function scheduler simulation (`loop.ts`), camera choreography (`shots.ts`), 3D machine meshes, materials, lighting, and post-processing. |
| `components/diagrams/` | Interactive technical visualizations for case studies and fallback media panels. |
| `components/sections/` | Full-width page sections wired to `content/` data. |
| `components/ui/` | Shared UI controls including `Nav`, `Palette` (`⌘K`), `CopyEmail`, `MediaFrame`, and `StatusList`. |
| `lib/contrast.mjs` | Validates colour token contrast pairings against WCAG AA (`>= 4.5:1`) before production builds. |
| `public/` | Static assets served directly (`resume.pdf`, certificates, hero stills, portrait, project screenshots). |
| `scripts/` | Optional developer utilities for capturing live screenshots and extracting PDF links (not shipped in runtime). |

---

## Getting Started

### Prerequisites

- **Node.js** `20+` (verified with `v26.13.1`)
- **npm** `10+` (verified with `11.20.0`)

### Install, Develop, Build & Preview

```bash
# 1. Clone the repository
git clone https://github.com/Kaushtubha/kaushtubham-portfolio.git
cd kaushtubham-portfolio

# 2. Clean install dependencies from package-lock.json
npm ci

# 3. Start the development server (http://localhost:3100)
npm run dev

# 4. Run the standalone WCAG AA colour-contrast check
npm run contrast

# 5. Build for production (runs contrast check, then next build)
npm run build

# 6. Serve the production build locally (http://localhost:3100)
npm start
```

> **Note:** No environment variables are required to run or build the site. Optional dev/build flags in `next.config.ts` are `KEEP_LAB` (keeps `/lab` and `/style` accessible in production mode) and `NEXT_DIST_DIR` (overrides the `.next` build output directory).

> **Tip:** Append `?tier=high`, `?tier=medium`, or `?tier=still` to any URL to test specific 3D rendering quality tiers.

---

## Deployment

This repository is deployed automatically on **Vercel**:

- **Live URL:** [https://kaushtubham-portfolio.vercel.app/](https://kaushtubham-portfolio.vercel.app/)
- **Production Branch:** `main` (every push to `main` triggers a new production build and deploy)
- **Framework Preset:** Next.js (auto-detected — no `vercel.json` required)
- **Build Command:** `npm run build` (`node lib/contrast.mjs && next build`)
- **Output Directory:** `.next` (Vercel default for Next.js)

If you attach a custom domain under **Vercel → Project → Settings → Domains**, update `site.url` in `content/site.ts` so canonical tags, `robots.txt`, `sitemap.xml`, and OpenGraph URLs match.

---

## Customization

| File | What to change |
| --- | --- |
| `content/site.ts` | Name, tagline, `site.url`, email, location, LinkedIn/GitHub URLs, hero copy, callouts, about stats, skills, achievements, certifications, and `moreLinks`. |
| `content/experience.ts` | Internship roles, dates, companies, descriptions, certificate links, and education details. |
| `content/projects.ts` | Flagship case studies, secondary project cards, RetailIQ RMSE figures, and `liveProjects` checked by `/api/status`. |
| `app/globals.css` & `lib/contrast.mjs` | Colour-field tokens (`--paper`, `--ink`, `--blue`, `--yellow`, `--green`, `--pink`). Keep both files in sync so the contrast check passes. |
| `public/images/kaushtubham.jpg` | Profile portrait (recommended portrait aspect ratio, ~`1000×1150`; rendered monochrome on a yellow card). |
| `public/resume.pdf` | Résumé PDF linked from navigation, command palette, and footer. |
| `public/media/<slug>.webp` | Project screenshots (`optiqueue.webp`, `geovision.webp`, `windlens.webp`, plus optional `bengaluru-traffic-ai.webp`). |
| `components/scene/shots.ts` | 3D camera angles, depth-of-field settings, and scroll-story keyframes. |

To refresh project screenshots from the live sites using Playwright:

```bash
node scripts/capture-media.mjs <path-to-playwright-core> <path-to-chrome> [slug] [wait-ms]
```

Convert the generated PNGs to WebP (e.g., `cwebp -q 82`) and save them in `public/media/`.

---

## Roadmap

- Add a live screenshot for **BengaluruTrafficAI** once its frontend runtime error is resolved (currently falls back to the interactive signal planner).
- Add real before/after satellite imagery (`geovision-before.webp`, `geovision-after.webp`) to enable the `WipeSlider` comparison on the GeoVision case study.
- Remove unused look-dev dependencies (`@gsap/react`, `maath`) and the unused `components/scene/HeroScene.tsx` stub in a future maintenance pass.

---

## Contact

- **Name:** Kaushtubham Shukla
- **Email:** [kaushtubhams@gmail.com](mailto:kaushtubhams@gmail.com)
- **LinkedIn:** [linkedin.com/in/kaushtubhamshukla](https://www.linkedin.com/in/kaushtubhamshukla)
- **GitHub:** [github.com/Kaushtubha](https://github.com/Kaushtubha)

---

## License

No license file is currently included in this repository. All rights reserved by Kaushtubham Shukla unless otherwise noted.
