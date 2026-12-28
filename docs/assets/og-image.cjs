// Génère public/og-image.jpg (1200 × 630) à partir de docs/assets/og-image.html.
// Usage : node docs/assets/og-image.cjs   (Playwright et Chromium requis)
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'og-image.html'));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(__dirname, '..', '..', 'public', 'og-image.jpg'), type: 'jpeg', quality: 90 });
  await browser.close();
  console.log('public/og-image.jpg écrit');
})();
