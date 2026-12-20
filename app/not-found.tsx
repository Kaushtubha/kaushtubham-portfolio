import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="tone-pink" style={{ minHeight: "100svh", display: "flex", alignItems: "center" }}>
      <div className="wrap">
        <p className="t-mono" style={{ margin: "0 0 20px" }}>
          Status: Dead letter · 404
        </p>
        <h1 className="t-display" style={{ margin: "0 0 28px", maxWidth: "12ch" }}>
          This page failed five retries.
        </h1>
        <p style={{ margin: "0 0 36px", maxWidth: "44ch", fontSize: 20 }}>
          It has been moved to the dead-letter queue. The rest of the site is still running.
        </p>
        <Link href="/" className="btn btn-primary">
          Back to the home page <span className="arrow" aria-hidden>→</span>
        </Link>
      </div>
    </main>
  );
}
