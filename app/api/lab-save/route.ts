import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

// Development-only: saves look-development captures from /lab to ../review. Disabled in production.
export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development") return new Response("Not found", { status: 404 });
  const { name, dataUrl, dir = "" } = (await req.json()) as { name: string; dataUrl: string; dir?: string };
  if (!/^[\w.-]+$/.test(name) || !/^[\w-]*$/.test(dir)) return new Response("Bad name", { status: 400 });
  const out = path.join(process.cwd(), "..", "review", dir);
  await mkdir(out, { recursive: true });
  const b64 = dataUrl.replace(/^data:image\/\w+;base64,/, "");
  await writeFile(path.join(out, name), Buffer.from(b64, "base64"));
  return Response.json({ ok: true });
}
