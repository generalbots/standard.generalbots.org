// Run against a local preview with Chromium and Playwright installed.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const apps = Object.keys(require('../data/app-guide-copy.json'));
const origin = process.env.STANDARD_PREVIEW_URL || 'http://127.0.0.1:3000';

async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.setDefaultTimeout(8000);
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
    for (const [index, lang] of ['pt', 'en', 'de', 'fr', 'es', 'it', 'ja', 'ko', 'ru', 'zh-cn'].entries()) {
      const strings = require('../lang/' + lang + '.json');
      const prefix = lang === 'en' ? '/' : '/intl/' + lang + '/';
      const width = index % 2 === 0 ? 390 : 1440;
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ colorScheme: index % 3 ? 'dark' : 'light' });
      const id = apps[index % apps.length];
      await page.goto(origin + prefix + id + '/', { waitUntil: 'domcontentloaded' });
      const button = page.locator('[data-copy-prompt]');
      const status = page.locator('.app-copy-row [role="status"]');
      const expected = strings['apppages.' + id + '.chat_prompt'];
      assert.equal((await button.innerText()).trim(), strings['standard.copy_prompt']);
      assert.equal(await page.locator('.app-toc').getAttribute('aria-label'), strings['app_page.on_this_page']);
      await button.click();
      await status.getByText(strings['downloads.copied'], { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', { value: undefined });
      });
      await button.click();
      await status.getByText(strings['standard.copy_fallback'], { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => window.getSelection().toString()), expected);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), lang + ' overflows');
    }
  } finally {
    await browser.close();
  }
  console.log('Verified copying and manual selection in all ten languages.');
}

check().catch(error => { console.error(error); process.exitCode = 1; });
