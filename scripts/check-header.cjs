// Run against the preview with Playwright and Chromium installed.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const origin = process.env.STANDARD_PREVIEW_URL || 'http://localhost:3000';
const routes = ['/', '/apps/', '/billing/', '/intl/de/billing/', '/blog/', '/blog/what-is-llm/',
  '/use-cases/sales-pipeline/', '/technical/', '/contact/', '/hosting/', '/downloads/',
  '/resources/already-using/data-science/', '/features/ai-search/', '/lite/', '/404.html'];

async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
  try {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 844 } });
      for (const route of routes) {
        await page.goto(new URL(route, origin).href, { waitUntil: 'domcontentloaded' });
        const header = page.locator('.gb-standard-header');
        await header.waitFor();
        for (const scroll of [0, 650]) {
          await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), scroll);
          const rect = await header.boundingBox();
          assert.equal(rect.y, 0, `${route} header top at ${width}px, scroll ${scroll}`);
          assert.equal(rect.height, 56, `${route} header height at ${width}px`);
        }
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
  console.log('Header aligned before and after scrolling in 30 desktop and mobile checks.');
}

check().catch(error => { console.error(error); process.exitCode = 1; });
