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
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
      await page.goto(new URL('/?lang=pt#features', origin).href, { waitUntil: 'domcontentloaded' });
      await page.waitForURL('**/intl/pt/#features');
      await page.waitForSelector('.gb-download[aria-label="Baixar Standard"]');
      assert.equal(await page.locator('.gb-download').getAttribute('href'), '/intl/pt/downloads/');
      const hosting = page.locator('a[data-i18n="nav.hosting"]');
      assert.deepEqual(await hosting.evaluateAll(links => links.map(a => a.pathname)),
        ['/intl/pt/hosting/', '/intl/pt/hosting/'], 'Desktop and mobile menus should preserve the language');
      for (const mode of ['light', 'dark', 'system']) {
        const contrast = await page.evaluate(theme => {
          window.__setTheme(theme);
          const luminance = rgb => {
            const channels = rgb.match(/\d+/g).slice(0, 3).map(n => Number(n) / 255)
              .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
            return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
          };
          const text = luminance(getComputedStyle(document.querySelector('.st-hero h1 span')).color);
          const bg = luminance(getComputedStyle(document.querySelector('.st-hero')).backgroundColor);
          return (Math.max(text, bg) + .05) / (Math.min(text, bg) + .05);
        }, mode);
        assert.ok(contrast >= 4.5, `Low contrast for hero heading with reduced motion in ${mode} mode`);
      }
      if (!await hosting.first().isVisible()) await page.locator('[data-mobile-menu]').click();
      await page.locator('a[data-i18n="nav.hosting"]:visible').click();
      await page.waitForURL('**/intl/pt/hosting/');
      await page.locator('a[href="#compare"]').click();
      await page.locator('.gb-language-control summary').click();
      await page.locator('.gb-language-menu button[data-lang="de"]').click();
      await page.waitForURL('**/intl/de/hosting/#compare');
      assert.equal(await page.locator('.hosting-options h3').count(), 4);
      await page.locator('.hosting-questions a').click();
      await page.waitForURL('**/intl/de/technical/#recovery');
      assert.equal(await page.locator('#recovery a').last().getAttribute('href'), '/intl/de/hosting/#compare');
      await page.close();
    }
  } finally {
    await browser.close();
  }
  console.log('Verified header alignment, language routing and reduced-motion contrast on desktop and mobile.');
}

check().catch(error => { console.error(error); process.exitCode = 1; });
