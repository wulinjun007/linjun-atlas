// Capture homepage screenshots (1440x900 PNG) for entries listed in pending.json.
// Usage: NODE_PATH=$(npm root -g) node scripts/capture-atlas.cjs <sites.json> <out-dir>
// Requires Playwright (global install is fine: NODE_PATH=$(npm root -g)).
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const dataFile = process.argv[2] || "data/sites.json";
const outDir = process.argv[3] || "capture-raw";
const data = JSON.parse(fs.readFileSync(dataFile, "utf8"));
const only = new Set(process.argv.slice(4));
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  let ok = 0;
  const targets = data.items.filter((it) => (only.size ? only.has(it.name) : true));
  for (const item of targets) {
    const out = path.join(outDir, `${item.name}.png`);
    if (fs.existsSync(out) && fs.statSync(out).size > 5000) continue;
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
      locale: "zh-CN",
      colorScheme: "dark",
    });
    const page = await ctx.newPage();
    try {
      await page.goto(item.url, { waitUntil: "load", timeout: 45000 });
      await page.waitForTimeout(2800);
      await page.mouse.move(720, 260);
      await page.waitForTimeout(500);
      await page.screenshot({ path: out, fullPage: false });
      ok += 1;
      console.log("captured", item.name);
    } catch (err) {
      console.log("failed", item.name, String(err.message).slice(0, 120));
    }
    await ctx.close();
  }
  await browser.close();
  console.log(`done ${ok}/${targets.length}`);
})();
