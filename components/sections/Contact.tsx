import { contact, site } from "@/content/site";
import CopyEmail from "@/components/ui/CopyEmail";
import ContactScene from "@/components/sections/ContactScene";

export default function Contact() {
  return (
    <section className="contact tone-green" id="contact" aria-labelledby="contact-title" data-tone="green" data-state="Completed">
      <ContactScene />
      <div className="wrap" style={{ position: "relative" }}>
        <p className="t-mono eyebrow" style={{ ["--dot" as string]: "var(--ink)" }}>
          {contact.label}
        </p>
        <h2 id="contact-title" className="t-display" data-split>
          {contact.headline}
        </h2>
        <a className="contact-mail" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        <div className="contact-actions">
          <CopyEmail />
          <a href={site.resume} className="btn btn-secondary" target="_blank" rel="noopener">
            Résumé (PDF)
          </a>
        </div>
      </div>
      <div className="wrap" style={{ position: "relative" }}>
        <footer className="contact-foot">
          <span className="t-small">{contact.footer}</span>
          <nav aria-label="Elsewhere">
            <a href={site.linkedin} target="_blank" rel="noopener">
              LinkedIn ↗
            </a>
            <a href={site.github} target="_blank" rel="noopener">
              GitHub ↗
            </a>
            <a href={site.resume} target="_blank" rel="noopener">
              Résumé ↗
            </a>
          </nav>
        </footer>
      </div>
    </section>
  );
}
