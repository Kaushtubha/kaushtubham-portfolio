import Link from "next/link";
import type { Flagship } from "@/content/projects";
import MediaFrame from "@/components/ui/MediaFrame";
import GreenTime from "@/components/diagrams/GreenTime";
import { hasMedia } from "@/lib/media";

export default function FlagshipPanel({ p, index, total }: { p: Flagship; index: number; total: number }) {
  return (
    <section
      className={`panel tone-${p.tone}`}
      id={index === 0 ? "work" : undefined}
      aria-labelledby={`${p.slug}-title`}
      data-tone={p.tone}
      data-state="In progress"
      data-panel
    >
      <div className="wrap grid12">
        <div className="panel-text">
          <div className="panel-index t-mono">
            <span>Selected work</span>
            <span>
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>
          <p className="t-mono" style={{ margin: "0 0 18px", color: "var(--fg-2)" }}>
            {p.kicker}
          </p>
          <h2
            id={`${p.slug}-title`}
            className="t-display"
            data-split
            style={p.name.length > 12 ? { fontSize: "clamp(34px, 3.7vw, 60px)" } : undefined}
          >
            {p.name}
          </h2>
          <p className="panel-summary" data-reveal>
            {p.summary}
          </p>
          <div className="panel-figs" data-reveal>
            {p.figures.map((f) => (
              <div key={f.label}>
                <strong>{f.value}</strong>
                <span>{f.label}</span>
              </div>
            ))}
          </div>
          <Link href={`/work/${p.slug}`} className="btn btn-primary" data-reveal data-flood={p.tone}>
            Read the case study <span className="arrow" aria-hidden>→</span>
          </Link>
        </div>
        <div className="panel-media" data-reveal>
          {hasMedia(p.media.src) ? (
            <MediaFrame media={p.media} href={`/work/${p.slug}`} tone={p.tone} />
          ) : (
            // No working screenshot: show the project's real signal rule, live, instead.
            <div className="panel-diagram">
              <p className="t-mono" style={{ margin: "0 0 14px" }}>Try it: the signal planner</p>
              <GreenTime />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
