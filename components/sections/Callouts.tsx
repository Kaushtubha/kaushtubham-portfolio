import { hero } from "@/content/site";

export default function Callouts() {
  return (
    <section className="wrap section" aria-label="How OptiQueue works" data-callouts data-tone="paper" data-state="Pending">
      <div className="callouts">
        {hero.callouts.map((c) => (
          <article className="callout" key={c.n}>
            <p className="t-mono" style={{ margin: 0, paddingTop: 8 }}>
              {c.n} {c.tag}
            </p>
            <div>
              <h2 className="t-h3" style={{ margin: "0 0 8px" }}>{c.title}</h2>
              <p>{c.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
