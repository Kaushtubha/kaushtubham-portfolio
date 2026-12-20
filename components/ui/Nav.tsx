import Link from "next/link";
import { site } from "@/content/site";

export default function Nav() {
  return (
    <header className="nav" data-nav>
      <div className="wrap nav-inner">
        <Link href="/" className="nav-name" aria-label={`${site.name}, home`}>
          {site.name}
        </Link>
        <nav aria-label="Main" className="nav-links">
          <Link href="/#work">Work</Link>
          <Link href="/#experience">Experience</Link>
          <Link href="/#contact">Contact</Link>
          <button type="button" className="nav-k t-mono" data-palette-open aria-label="⌘K command menu" title="Command menu">
            ⌘K
          </button>
          <a href={site.resume} className="btn btn-primary nav-cta" target="_blank" rel="noopener">
            Résumé
          </a>
        </nav>
      </div>
    </header>
  );
}
