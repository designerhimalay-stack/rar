// Screenshots of the public site at phone and desktop widths, for checking changes by eye and
// comparing them with the client's references.
//
//   npm run build && npx next start -p 3107      (in another terminal)
//   node scripts/visual-check.mjs [baseUrl] [outDir]
//
// Defaults: http://localhost:3107 and ./visual-check/<timestamp>. Each page is captured one screen
// at a time while scrolling, because the scroll-driven sections only look right at their own
// scroll position; a full-page capture shows them half-animated. Also opens the menu, the enquiry
// drawer, a service card and the photo viewer. Console errors and failed requests are written to
// report.txt in the output folder.
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = (process.argv[2] ?? "http://localhost:3107").replace(/\/$/, "");
const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const OUT = path.resolve(process.argv[3] ?? path.join("visual-check", stamp));

const VIEWPORTS = [
  { name: "phone", width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { name: "desktop", width: 1440, height: 900, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
];

const report = [];
const note = (line) => {
  report.push(line);
  console.log(line);
};

async function settle(page, ms = 700) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(ms);
}

/** Scroll through the page one screen at a time, saving each screen. */
async function scrollShots(page, dir, name) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const view = page.viewportSize().height;
  const step = Math.round(view * 0.85);
  let i = 0;
  for (let y = 0; y < height; y += step) {
    // Lenis smooth scroll listens to wheel input, so scroll the window directly and let it catch up.
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(650);
    await page.screenshot({ path: path.join(dir, `${name}-${String(i).padStart(2, "0")}.png`) });
    i += 1;
    if (i > 60) break;
  }
  note(`  ${name}: ${i} screens (${height}px tall)`);
}

async function firstHref(page, selector) {
  return page.$eval(selector, (a) => a.getAttribute("href")).catch(() => null);
}

async function run() {
  const browser = await chromium.launch();
  for (const vp of VIEWPORTS) {
    const dir = path.join(OUT, vp.name);
    await mkdir(dir, { recursive: true });
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.deviceScaleFactor,
      isMobile: vp.isMobile,
      hasTouch: vp.hasTouch,
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    page.on("console", (m) => m.type() === "error" && note(`  [${vp.name}] console error on ${page.url()}: ${m.text()}`));
    page.on("pageerror", (e) => note(`  [${vp.name}] page error on ${page.url()}: ${e.message}`));
    page.on("response", (r) => r.status() >= 400 && note(`  [${vp.name}] ${r.status()} ${r.url()}`));

    note(`${vp.name} (${vp.width}x${vp.height})`);

    // Home
    await page.goto(`${BASE}/`, { waitUntil: "load" });
    await settle(page, 1500);
    await scrollShots(page, dir, "home");

    // Menu
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(400);
    const menu = page.locator("button[aria-expanded]").first();
    if (await menu.count()) {
      await menu.click();
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(dir, "menu.png") });
      await menu.click().catch(() => page.keyboard.press("Escape"));
      await page.waitForTimeout(600);
    }

    // Enquiry drawer
    const enquire = page.getByRole("button", { name: /enquire/i }).first();
    if (await enquire.count()) {
      await enquire.click();
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(dir, "enquiry.png") });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(600);
    }

    // An area's guide, opened (the scatter's photos only take clicks once spread, so scroll there)
    const areas = await page.evaluate(() => {
      const el = document.getElementById("areas");
      if (!el) return null;
      let top = 0;
      for (let n = el; n; n = n.offsetParent) top += n.offsetTop;
      return top;
    });
    if (areas !== null) {
      await page.evaluate((top) => window.scrollTo({ top: top + 750, behavior: "instant" }), areas);
      await page.waitForTimeout(900);
      const area = page.locator("#areas button[aria-haspopup='dialog']").first();
      if (await area.count()) {
        await area.click({ force: true }).catch(() => {});
        await page.waitForTimeout(900);
        await page.screenshot({ path: path.join(dir, "area-guide.png") });
        await page.keyboard.press("Escape");
        await page.waitForTimeout(500);
      }
    }

    // A service's page, from the first card
    const service = await firstHref(page, "a[href^='/services/']");
    if (service) {
      await page.goto(`${BASE}${service}`, { waitUntil: "load" });
      await settle(page, 1200);
      await scrollShots(page, dir, "service");
    } else note("  no service link found on /");

    // Listings, a filtered view, and the first property
    await page.goto(`${BASE}/properties`, { waitUntil: "load" });
    await settle(page);
    await scrollShots(page, dir, "properties");
    await page.goto(`${BASE}/properties?area=Dubai%20Marina`, { waitUntil: "load" });
    await settle(page);
    await page.screenshot({ path: path.join(dir, "properties-dubai-marina.png") });

    const property = await firstHref(page, "a[href^='/property/']");
    if (property) {
      await page.goto(`${BASE}${property}`, { waitUntil: "load" });
      await settle(page, 1200);
      await scrollShots(page, dir, "property");
      const photo = page.locator("[aria-label^='Open '][aria-label*='full screen']").first();
      if (await photo.count()) {
        await photo.click();
        await page.waitForTimeout(900);
        await page.screenshot({ path: path.join(dir, "property-photo-viewer.png") });
        await page.keyboard.press("Escape");
      }
    } else note("  no property link found on /properties");

    // Journal
    await page.goto(`${BASE}/blog`, { waitUntil: "load" });
    await settle(page);
    await scrollShots(page, dir, "blog");
    const article = await firstHref(page, "a[href^='/blog/']");
    if (article) {
      await page.goto(`${BASE}${article}`, { waitUntil: "load" });
      await settle(page);
      await scrollShots(page, dir, "blog-article");
    }

    await context.close();
  }
  await browser.close();
  await writeFile(path.join(OUT, "report.txt"), report.join("\n") + "\n", "utf8");
  console.log(`\nSaved to ${OUT}`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
