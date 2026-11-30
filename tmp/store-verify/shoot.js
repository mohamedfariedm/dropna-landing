const { chromium } = require("@playwright/test");
(async () => {
  const b = await chromium.launch({ channel: "msedge" });
  const out = "tmp/store-verify";
  for (const loc of ["ar", "en"]) {
    for (const w of [1440, 390]) {
      const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
      await p.goto(`http://localhost:3000/${loc}`, { waitUntil: "networkidle", timeout: 120000 });
      await p.evaluate(() => document.fonts.ready);
      const cta = p.locator("#download a[href]").first().locator("..");
      await cta.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
      await cta.screenshot({ path: `${out}/cta-${loc}-${w}.png` });
      const foot = p.locator("footer a[target=_blank]").first().locator("..");
      await foot.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
      await foot.screenshot({ path: `${out}/footer-${loc}-${w}.png` });
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      console.log(loc, w, "overflowX", overflow);
      if (w === 1440) {
        await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
        await p.locator("header button[aria-haspopup=menu]").click(); await p.waitForTimeout(600);
        const menu = p.locator("[role=menu]");
        const bb = await menu.boundingBox();
        await p.screenshot({ path: `${out}/menu-${loc}.png`, clip: { x: bb.x - 30, y: bb.y - 20, width: bb.width + 60, height: bb.height + 50 } });
      }
      await p.close();
    }
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });