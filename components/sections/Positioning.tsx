import { PHOTO_SRC, positioning, skills } from "@/content/site";
import StatusList from "@/components/ui/StatusList";

export default function Positioning() {
  return (
    <section className="section tone-paper" id="about" aria-labelledby="pos-title" data-tone="paper" data-state="In progress">
      <div className="wrap grid12">
        <p className="t-mono eyebrow" style={{ gridColumn: "1 / -1", ["--dot" as string]: "var(--yellow)" }}>
          About
        </p>
        <h2 id="pos-title" className="t-h2 pos-statement" data-split>
          {positioning.statement}
        </h2>
        <div className="pos-body">
          <p data-reveal>{positioning.paragraph}</p>
          <dl className="facts">
            {positioning.facts.map((f) => (
              <div className="fact" key={f.value} data-reveal>
                <dt className="sr-only">{f.label}</dt>
                <dd style={{ margin: 0 }}>
                  <span className="t-figure">{f.value}</span>
                  <span className="t-small">{f.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="pos-side">
          <figure className="portrait" style={{ margin: 0 }} data-reveal>
            <img src={PHOTO_SRC} alt="Portrait of Kaushtubham Shukla" width={1000} height={1150} loading="lazy" />
            <figcaption className="t-mono">Bhopal, India</figcaption>
          </figure>
          <StatusList />
        </div>
        <div className="skills" aria-label="Skills">
          {skills.map((s) => (
            <div key={s.group} data-reveal>
              <h3 className="t-mono">{s.group}</h3>
              <ul>
                {s.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
