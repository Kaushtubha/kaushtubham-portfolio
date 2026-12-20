import { moreLinks } from "@/content/site";
import { secondary } from "@/content/projects";
import MediaFrame from "@/components/ui/MediaFrame";
import RmseBars from "@/components/diagrams/RmseBars";

function DocVisual() {
  // A drawn summary of what Dastawez does: parsed layout blocks and a cited answer. Not a fake screenshot.
  return (
    <div className="doc-visual" aria-hidden>
      <div className="doc-line" style={{ width: "42%", height: 14, background: "rgba(10,15,31,.32)" }} />
      <div className="doc-line" style={{ width: "92%" }} />
      <div className="doc-line" style={{ width: "86%" }} />
      <div className="doc-line" style={{ width: "64%" }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 6, margin: "6px 0" }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="doc-line" style={{ height: 22, borderRadius: 6 }} />
        ))}
      </div>
      <div className="doc-cite t-mono">
        <span>Answer</span>
        <span style={{ marginLeft: "auto" }}>Cited · page 12</span>
      </div>
    </div>
  );
}

export default function MoreWork() {
  return (
    <section className="section tone-paper" aria-labelledby="more-title" data-tone="paper" data-state="In progress">
      <div className="wrap">
        <div className="section-head">
          <p className="t-mono eyebrow" style={{ ["--dot" as string]: "var(--pink)" }}>
            More projects
          </p>
          <h2 id="more-title" className="t-h2" data-split>
            More work.
          </h2>
        </div>
        <div className="more-grid">
          {secondary.map((s) => (
            <article key={s.name} className={`card tone-${s.tone}`} data-reveal>
              <h3 className="t-h3" style={{ fontSize: "clamp(30px, 2.6vw, 40px)" }}>
                {s.name}
              </h3>
              <p>{s.summary}</p>
              <div className="card-links">
                {s.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener">
                    {l.label} ↗
                  </a>
                ))}
              </div>
              <div className="card-visual">
                {s.chart === "rmse" ? (
                  <RmseBars />
                ) : s.media ? (
                  <MediaFrame media={s.media} sizes="(max-width: 1000px) 100vw, 33vw" />
                ) : (
                  <DocVisual />
                )}
              </div>
            </article>
          ))}
        </div>
        <nav className="more-links" aria-label="Other projects">
          {moreLinks.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener">
              {l.label} <span aria-hidden>↗</span>
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
