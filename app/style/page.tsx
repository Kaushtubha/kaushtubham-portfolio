// Development-only style sheet (redirected to / in production).
const tones = ["paper", "blue", "yellow", "green", "pink"] as const;

export default function StylePage() {
  return (
    <main id="main" style={{ paddingTop: 120 }}>
      <div className="wrap" style={{ display: "grid", gap: 48, paddingBottom: 120 }}>
        <div>
          <p className="t-mono">Display 112</p>
          <p className="t-display" style={{ margin: 0 }}>Backends that keep running</p>
          <p className="t-mono">H2 72</p>
          <p className="t-h2" style={{ margin: 0 }}>I build things that work in production.</p>
          <p className="t-mono">H3 32</p>
          <p className="t-h3" style={{ margin: 0 }}>A worker dies. The job doesn’t.</p>
          <p className="t-body">Body 18. Every job is ranked by priority and deadline in a min-heap. Dispatch takes under 1.2 ms.</p>
          <p className="t-small">Small 14. Checked 11:42 · Bhopal, India</p>
          <p className="t-mono">Mono label 12 · In progress</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 24 }}>
          {tones.map((t) => (
            <div key={t} className={`tone-${t}`} style={{ borderRadius: 20, padding: 28, minHeight: 260, display: "grid", alignContent: "space-between", boxShadow: "inset 0 0 0 1px var(--line)" }}>
              <div>
                <p className="t-mono" style={{ margin: 0, color: "var(--fg-2)" }}>{t}</p>
                <p className="t-h3" style={{ margin: "8px 0" }}>Heading on {t}</p>
                <p style={{ margin: 0, color: "var(--fg-2)" }}>Body text on {t}.</p>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <a className="btn btn-primary" href="#">Primary</a>
                <a className="btn btn-secondary" href="#">Secondary</a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
