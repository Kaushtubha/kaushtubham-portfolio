import { liveProjects } from "@/content/projects";

export const dynamic = "force-dynamic";

type State = "up" | "waking" | "down";

async function check(url: string): Promise<State> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    let res = await fetch(url, { method: "HEAD", signal: ctrl.signal, redirect: "follow", cache: "no-store" });
    // Some hosts reject HEAD; retry with GET before calling it down.
    if (res.status === 405 || res.status === 501) {
      res = await fetch(url, { method: "GET", signal: ctrl.signal, redirect: "follow", cache: "no-store" });
    }
    if (res.status < 400) return "up";
    // Free-tier hosts answer 502/503 while a sleeping container boots.
    if (res.status === 502 || res.status === 503 || res.status === 504) return "waking";
    return "down";
  } catch {
    // A timeout on a free-tier backend almost always means it is cold-starting.
    return ctrl.signal.aborted ? "waking" : "down";
  } finally {
    clearTimeout(timer);
  }
}

export async function GET() {
  const results = await Promise.all(
    liveProjects.map(async (p) => ({ name: p.name, state: await check(p.url) })),
  );
  return Response.json(
    { results, checkedAt: new Date().toISOString() },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } },
  );
}
