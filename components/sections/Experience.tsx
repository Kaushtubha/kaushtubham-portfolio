import { education, experience } from "@/content/experience";

export default function Experience() {
  return (
    <section className="section tone-paper" id="experience" aria-labelledby="exp-title" data-tone="paper" data-state="In progress">
      <div className="wrap">
        <div className="section-head">
          <p className="t-mono eyebrow" style={{ ["--dot" as string]: "var(--blue)" }}>
            In progress
          </p>
          <h2 id="exp-title" className="t-h2" data-split>
            Experience.
          </h2>
        </div>
        <div className="rows">
          {experience.map((j) => (
            <article className="row" key={j.company} data-reveal>
              <p className="t-mono row-dates" style={{ margin: 0 }}>
                {j.dates}
              </p>
              <div>
                <h3 className="t-h3">{j.role}</h3>
                <div className="row-co">
                  {j.company} · {j.place}
                </div>
              </div>
              <div>
                <p>{j.body}</p>
                {j.certificate && (
                  <a className="row-link" href={j.certificate} target="_blank" rel="noopener">
                    Internship certificate ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
        <div className="edu">
          <h3 className="t-h2" style={{ fontSize: "clamp(32px, 3.2vw, 48px)", margin: "0 0 28px" }} data-split>
            Education.
          </h3>
          <div className="rows">
            <article className="row" data-reveal>
              <p className="t-mono row-dates" style={{ margin: 0 }}>
                {education.dates}
              </p>
              <div>
                <h3 className="t-h3">{education.school}</h3>
              </div>
              <p>{education.degree}</p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
