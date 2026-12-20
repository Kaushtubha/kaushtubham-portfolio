import { achievements, certifications } from "@/content/site";

export default function Achievements() {
  return (
    <section className="section tone-paper" aria-labelledby="ach-title" data-tone="paper" data-state="In progress" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="section-head">
          <p className="t-mono eyebrow" style={{ ["--dot" as string]: "var(--green)" }}>
            Recognition
          </p>
          <h2 id="ach-title" className="t-h2" data-split>
            Achievements.
          </h2>
        </div>
        <div className="ach-grid">
          <div style={{ display: "grid", gap: "var(--gutter)", alignContent: "start" }}>
            {achievements.map((a) => (
              <article className="ach" key={a.title} data-reveal>
                <h3 className="t-h3">{a.title}</h3>
                {a.body && <p>{a.body}</p>}
              </article>
            ))}
          </div>
          <article className="ach" data-reveal>
            <h3 className="t-mono" style={{ margin: "0 0 20px", color: "var(--ink-2)" }}>
              Certifications
            </h3>
            <ul className="certs">
              {certifications.map((c) => (
                <li key={c.name}>
                  {c.href ? (
                    <a href={c.href} target="_blank" rel="noopener">
                      {c.name} ↗
                    </a>
                  ) : (
                    <strong>{c.name}</strong>
                  )}
                  <span>{c.issuer}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
