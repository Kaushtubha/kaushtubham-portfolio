import Link from "next/link";
import { existsSync } from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { flagships } from "@/content/projects";
import MediaFrame from "@/components/ui/MediaFrame";
import { hasMedia } from "@/lib/media";
import StateMachine from "@/components/diagrams/StateMachine";
import GreenTime from "@/components/diagrams/GreenTime";
import WipeSlider from "@/components/diagrams/WipeSlider";

export function generateStaticParams() {
  return flagships.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = flagships.find((f) => f.slug === slug);
  if (!p) return {};
  return {
    title: `${p.name} — Kaushtubham Shukla`,
    description: p.summary,
    alternates: { canonical: `/work/${p.slug}` },
  };
}

const DIAGRAM_TITLE = {
  "state-machine": "Try the job lifecycle.",
  "green-time": "Try the signal planner.",
  wipe: "Before and after.",
} as const;

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = flagships.findIndex((f) => f.slug === slug);
  if (i < 0) notFound();
  const p = flagships[i];
  const next = flagships[(i + 1) % flagships.length];

  return (
    <main id="main" data-case={p.tone}>
      <header className={`cs-head tone-${p.tone}`} data-tone={p.tone} data-state="In progress">
        <div className="wrap" style={{ width: "100%" }}>
          <p className="t-mono" style={{ margin: "0 0 20px", color: "var(--fg-2)" }}>
            Case study · {p.kicker}
          </p>
          <h1 className="t-display" data-split style={p.name.length > 12 ? { fontSize: "clamp(40px, 7vw, 112px)" } : undefined}>
            {p.name}
          </h1>
          <p className="panel-summary" data-reveal>
            {p.summary}
          </p>
          <dl className="cs-meta" data-reveal>
            <div>
              <dt className="t-mono">Role</dt>
              <dd>Sole developer</dd>
            </div>
            <div>
              <dt className="t-mono">When</dt>
              <dd>{p.dates}</dd>
            </div>
            <div>
              <dt className="t-mono">Stack</dt>
              <dd>{p.stack.slice(0, 5).join(", ")}</dd>
            </div>
            <div>
              <dt className="t-mono">Links</dt>
              <dd style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <a href={p.live} target="_blank" rel="noopener">
                  Live ↗
                </a>
                <a href={p.code} target="_blank" rel="noopener">
                  Code ↗
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </header>

      {hasMedia(p.media.src) && (
        <div className="wrap cs-media" data-reveal>
          <MediaFrame media={p.media} priority sizes="(max-width: 1400px) 100vw, 1360px" />
        </div>
      )}

      <div className="wrap">
        <section className="cs-block" style={{ marginTop: 96 }}>
          <h2 className="t-h3">The problem</h2>
          <div className="cs-body" data-reveal>
            <p>{p.problem}</p>
          </div>
        </section>

        <section className="cs-block">
          <h2 className="t-h3">What I built</h2>
          <div className="cs-body">
            <ul className="cs-list">
              {p.built.map((b) => (
                <li key={b} data-reveal>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="cs-block">
          <h2 className="t-h3">How it works</h2>
          <div className="cs-body" data-reveal>
            <h3 className="t-h3" style={{ margin: "0 0 20px" }}>
              {DIAGRAM_TITLE[p.diagram]}
            </h3>
            {p.diagram === "state-machine" && <StateMachine />}
            {p.diagram === "green-time" && <GreenTime />}
            {p.diagram === "wipe" && (
              <WipeSlider
                available={["geovision-before.webp", "geovision-after.webp"].every((f) =>
                  existsSync(path.join(process.cwd(), "public/media", f)),
                )}
              />
            )}
          </div>
        </section>

        <section className="cs-block">
          <h2 className="t-h3">Results</h2>
          <div className="cs-body">
            <div className="results">
              {p.results.map((r) => (
                <div className="result" key={r.label} data-reveal>
                  <span className="t-figure">{r.value}</span>
                  <strong>{r.label}</strong>
                  {r.note && <span>{r.note}</span>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {p.limits && (
          <section className="cs-block">
            <h2 className="t-h3">Limits</h2>
            <div className="cs-body" data-reveal>
              <div className="cs-limits">
                <p style={{ fontSize: 18 }}>{p.limits}</p>
              </div>
            </div>
          </section>
        )}
      </div>

      <Link href={`/work/${next.slug}`} className={`cs-next tone-${next.tone}`} data-flood={next.tone} data-tone={next.tone}>
        <span className="wrap" style={{ display: "block" }}>
          <span className="t-mono">Next project</span>
          <span className="t-display">
            {next.name} <span aria-hidden>→</span>
          </span>
        </span>
      </Link>
    </main>
  );
}
