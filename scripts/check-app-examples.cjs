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

      await page.goto(origin + prefix + 'sheet/', { waitUntil: 'domcontentloaded' });
      const slider = page.locator('#actual-amount');
      const delta = page.locator('.app-budget output');
      const signed = new Intl.NumberFormat(lang, { signDisplay: 'exceptZero' });
      assert.equal(await delta.textContent(), signed.format(600));
      for (const [value, amount] of [[0, -12000], [12000, 0], [18000, 6000]]) {
        await slider.fill(String(value));
        assert.equal(await delta.textContent(), signed.format(amount));
        assert.equal(Number(await page.locator('[data-bar]').getAttribute('width')), value / 50);
      }
      await page.locator('[data-reset]').click();
      assert.equal(await slider.inputValue(), '12600');
      assert.equal(await delta.textContent(), signed.format(600));

      await page.goto(origin + prefix + 'tasks/', { waitUntil: 'domcontentloaded' });
      const bins = page.locator('.app-inventory details');
      await page.waitForFunction(() => [...document.querySelectorAll('.app-inventory use')].every(el => el.getBBox().width > 0));
      for (const [i, status] of ['counted', 'empty', 'unknown'].entries()) {
        await bins.nth(i).locator('summary').press('Enter');
        const message = bins.nth(i).locator('p');
        assert.ok(await message.isVisible());
        assert.equal(await message.textContent(), strings['apppages.tasks.sample_' + status]);
      }
    }
  } finally {
    await browser.close();
  }
  console.log('Verified copying, manual selection, budget calculations and inventory decisions in all ten languages.');
}

check().catch(error => { console.error(error); process.exitCode = 1; });
