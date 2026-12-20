// Captures real screenshots of the live projects for the portfolio.
// Usage: node scripts/capture-media.mjs <path-to-playwright-core> <chrome-executable>
// Output: public/media/<slug>.png (convert to WebP afterwards with cwebp).
import { createRequire } from "node:module";
import path from "node:path";
import { mkdir } from "node:fs/promises";

const [, , pwPath, exe, only, extraWait = "6000"] = process.argv;
const require = createRequire(import.meta.url);
const { chromium } = require(pwPath);

const OUT = path.resolve("public/media");
await mkdir(OUT, { recursive: true });

const targets = [
  {
    slug: "optiqueue",
    url: "https://optiqueue.onrender.com",
    // Fire the real demo workload, then let the dashboard animate.
    act: async (page) => {
      const btn = page.getByRole("button", { name: /demo/i }).first();
      if (await btn.count()) {
        await btn.click().catch(() => {});
        await page.waitForTimeout(5000);
      }
    },
  },
  { slug: "bengaluru-traffic-ai", url: "https://bengaluru-traffic-ai.vercel.app" },
  { slug: "geovision", url: "https://geo-vision-delta.vercel.app" },
  { slug: "windlens", url: "https://windlens-analytics.vercel.app" },
];

const browser = await chromium.launch({ executablePath: exe, headless: true });
for (const t of targets.filter((x) => !only || x.slug === only)) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const started = Date.now();
  try {
    // Free-tier backends can take up to a minute to wake.
    await page.goto(t.url, { waitUntil: "domcontentloaded", timeout: 90_000 });
    await page.waitForLoadState("networkidle", { timeout: 90_000 }).catch(() => {});
    await page.waitForTimeout(Number(extraWait));
    if (t.act) await t.act(page);
    await page.screenshot({ path: path.join(OUT, `${t.slug}.png`) });
    console.log("ok", t.slug, `${((Date.now() - started) / 1000).toFixed(0)}s`);
  } catch (e) {
    console.log("FAIL", t.slug, e.message.split("\n")[0]);
  }
  await ctx.close();
}
await browser.close();
