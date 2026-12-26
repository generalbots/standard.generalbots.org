// Run against a local preview with Chromium and Playwright installed.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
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

      await page.goto(origin + prefix + 'canvas/', { waitUntil: 'domcontentloaded' });
      const toggle = page.locator('[data-labels-inside]');
      const save = page.locator('[data-save-chart]');
      assert.equal(await save.getAttribute('href'), '/examples/review-times.svg');
      await toggle.check();
      const [download] = await Promise.all([page.waitForEvent('download'), save.click()]);
      assert.equal(download.suggestedFilename(), 'review-times.svg');
      const chart = await page.evaluate(xml => {
        const svg = new DOMParser().parseFromString(xml, 'image/svg+xml');
        return {
          name: svg.documentElement.localName,
          values: [...svg.querySelectorAll('text')].map(node => node.textContent),
          positions: [...svg.querySelectorAll('text')].slice(0, 4).map(node => Number(node.getAttribute('y'))),
          transforms: svg.querySelectorAll('[transform], linearGradient, radialGradient').length
        };
      }, readFileSync(await download.path(), 'utf8'));
      assert.deepEqual(chart, {
        name: 'svg', values: ['12', '18', '9', '15', 'A', 'B', 'C', 'D'],
        positions: [86, 50, 104, 68], transforms: 0
      });
      await toggle.uncheck();
      assert.equal(await save.getAttribute('href'), '/examples/review-times.svg');

      await page.goto(origin + prefix + 'vibe/', { waitUntil: 'domcontentloaded' });
      const invoice = page.locator('[data-invoices]');
      const balance = page.locator('.app-artifact output');
      assert.equal(await invoice.inputValue(), 'A-102');
      const money = new Intl.NumberFormat(lang, {
        style: 'currency', currency: 'USD', currencyDisplay: 'code', minimumFractionDigits: 0
      });
      for (const [number, billed, received] of [['A-101', 1250, 1250], ['A-102', 850, 800], ['A-103', 600, 600]]) {
        await invoice.selectOption(number);
        assert.equal(await balance.textContent(), money.format(billed - received));
        assert.equal(await page.locator('[data-amount="paid"]').textContent(), money.format(received));
        assert.equal(Number(await page.locator('[data-invoice-bar="paid"]').getAttribute('width')), 360 * received / billed);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), lang + ' overflows');
      }

      await page.goto(origin + prefix + 'products/#sample-title');
      const mugs = page.locator('#mugs');
      const quote = page.locator('.app-sales output');
      const next = page.locator('[data-sale-link]');
      assert.equal(await mugs.inputValue(), '48');
      for (const count of [48, 96, 24, 72]) {
        await mugs.selectOption(String(count));
        const cost = count / 6 * 135;
        assert.equal(await quote.textContent(), money.format(cost));
        assert.equal(await page.locator('[data-sale="saving"]').textContent(), money.format(count * 25 - cost));
      }
      await next.click();
      await page.waitForURL(origin + prefix + 'crm/?mugs=72#sample-title');
      assert.equal(await page.locator('[data-sale="quantity"]').textContent(), '72');
      for (const [stage, weight] of [['proposal', 50], ['negotiation', 75], ['won', 0]]) {
        await page.locator(`input[name="stage"][value="${stage}"]`).check();
        assert.equal(await page.locator('[data-sale="deal"]').textContent(), money.format(1620));
        assert.equal(await quote.textContent(), money.format(1620 * weight / 100));
        assert.equal(Number(await page.locator('[data-weight-bar]').getAttribute('width')), 360 * weight / 100);
      }
      await next.click();
      await page.waitForURL(origin + prefix + 'products/?mugs=72#sample-title');
      assert.equal(await mugs.inputValue(), '72');
      await page.goto(origin + prefix + 'crm/?mugs=-6&stage=unknown#sample-title');
      assert.equal(await quote.textContent(), money.format(540));

      await page.goto(origin + prefix + 'calendar/#sample-title');
      const fitting = page.locator('#fitting-start');
      const result = page.locator('.app-rehearsal output');
      const minutes = new Intl.NumberFormat(lang, { style: 'unit', unit: 'minute', unitDisplay: 'long' });
      assert.equal(await fitting.getAttribute('aria-valuetext'), '15:15');
      assert.equal(await result.innerText(), minutes.format(15));
      await fitting.press('Home');
      for (const [index, overlap] of [0, 15, 30, 30, 30, 15, 0].entries()) {
        if (index) await fitting.press('ArrowRight');
        const start = 840 + index * 15;
        assert.equal(await fitting.inputValue(), String(start));
        assert.equal(await page.locator('[data-start]').textContent(), await fitting.getAttribute('aria-valuetext'));
        assert.equal(await result.innerText(), overlap ? minutes.format(overlap) : strings['apppages.calendar.sample_free']);
        assert.equal(Number(await page.locator('[data-overlap]').getAttribute('width')), overlap * 3);
        assert.equal(Number(await page.locator('[data-slot]').getAttribute('x')), index * 45);
      }
      assert.equal(new URL(page.url()).searchParams.get('fitting'), '930');
      await page.reload();
      assert.equal(await fitting.inputValue(), '930');
      await page.locator('.app-rehearsal .app-btn').click();
      await page.waitForURL(origin + prefix + 'mail/#sample-title');

      for (const [guide, cases, next] of [
        ['mail', ['reply', 'all', 'forward'], 'calendar/#sample-title'],
        ['drive', ['changed', 'deleted', 'occupied'], 'apps/#dir-system'],
        ['meet', ['window', 'screen', 'stop'], 'slides/#interface'],
        ['paper', ['original', 'promise', 'estimate'], 'docs/#interface'],
        ['automations', ['load', 'check', 'send']],
        ['billing', ['preview', 'new', 'linked']],
        ['approvals', ['same', 'changed', 'unavailable']]
      ]) {
        if (guide !== 'mail') await page.goto(origin + prefix + guide + '/#sample-title');
        await page.locator('.gb-standard-header').waitFor();
        const sample = page.locator('.app-review');
        const top = await sample.locator('h3').boundingBox();
        const menu = await page.locator('.app-toc').boundingBox();
        const gap = top.y - (menu.y + menu.height);
        assert.ok(gap >= 0 && gap <= 70, `${lang}/${guide} sample offset: ${gap}`);
        if (next) {
          assert.equal(await sample.locator('.app-btn').getAttribute('href'), prefix + next);
        }
        if (['meet', 'automations', 'billing', 'approvals'].includes(guide)) {
          assert.equal(await page.locator('.app-chip--preview').textContent(), strings['app_page.preview']);
        }
        assert.equal(await sample.locator('use').count(), cases.length);
        await page.waitForFunction(() => [...document.querySelectorAll('.app-review use')].every(el => el.getBBox().width > 85));
        for (const [i, key] of cases.entries()) {
          const card = sample.locator('details').nth(i);
          const prefix = 'apppages.' + guide + '.sample_' + key;
          const result = card.locator('p');
          assert.equal(await card.locator('strong').textContent(), strings[prefix + '_value']);
          assert.equal(await result.isVisible(), i === 0);
          if (i > 0) await card.locator('summary').press('Enter');
          assert.ok(await result.isVisible());
          assert.equal(await result.textContent(), strings[prefix + '_result']);
          await card.locator('summary').press('Space');
          assert.ok(await result.isHidden());
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
    }
    await page.goto(origin + '/intl/pt/integrations/');
    const capability = page.locator('#capabilitySearch');
    const jobs = page.locator('[aria-labelledby="cap-jobs"]');
    await capability.fill('execucao');
    assert.equal(await jobs.locator('[data-capability]:visible').count(), 1);
    assert.equal(await jobs.locator('.app-count').textContent(), '1');
    await capability.fill('status das tarefas');
    assert.equal(await jobs.locator('[data-capability]:visible').count(), 6);
    assert.equal(await page.locator('#capabilityCount').textContent(), '6 de 11 recursos');
    await page.locator('#capabilityClear').click();
    assert.equal(await page.locator('[data-capability]:visible').count(), 11);
    await page.goto(origin + '/intl/pt/apps/');
    const search = page.locator('[data-directory] input[type=search]');
    for (const [term, id] of [['atas', 'meet'], ['bancos', 'integrations'], ['relógio de ponto', 'timeclock'], ['clock-widget', 'clock']]) {
      await search.fill(term);
      assert.ok(await page.locator(`[data-app="${id}"]`).isVisible(), term);
    }
    for (const [topic, term] of [['time', 'clock-widget'], ['retail', 'PDV'], ['files', 'lixeira']]) {
      await search.fill(term);
      const comparison = page.locator(`[data-compare="${topic}"]`);
      assert.equal(await page.locator('[data-compare]:visible').count(), 1);
      await comparison.locator('summary').press('Enter');
      assert.equal(await comparison.locator('use').count(), 3);
      await page.waitForFunction(key => [...document.querySelectorAll(`[data-compare="${key}"] use`)]
        .every(el => el.getBBox().width > 90), topic);
    }
    await search.fill('evento');
    assert.equal(await page.locator('[data-compare]:visible').count(), 0);
    assert.ok(await page.locator('[data-category="system"] [data-app="events"]').isVisible());
    const system = page.locator('[data-category-filter="system"]');
    await system.click();
    await search.fill('versoes drive');
    assert.equal(await page.locator('[data-app]:visible').count(), 1);
    assert.ok(await page.locator('[data-app="drive"]').isVisible());
    await search.fill('inexistente987');
    assert.ok(await page.locator('[data-directory-empty]').isVisible());
    const reset = page.locator('[data-directory-reset]');
    await reset.press('Enter');
    assert.ok(await reset.isHidden());
    assert.ok(await search.evaluate(input => input === document.activeElement && !input.value));
    assert.equal(await page.locator('[data-category-filter="all"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('[data-app]:visible').count(), 67);
    // Exercise the recovery path even if the broken thumbnail was cached before startup.
    await page.route('**/thumbs/jukebox.webp', route => route.abort());
    await page.goto(origin + '/apps/');
    await page.locator('[data-directory] input[type=search]').fill('jukebox');
    const preview = page.locator('.st-directory-card[href$="/jukebox.html"] img');
    await preview.scrollIntoViewIfNeeded();
    await page.waitForFunction(img => img.getAttribute('src') === img.dataset.fallback && img.naturalWidth > 0,
      await preview.elementHandle());
  } finally {
    await browser.close();
  }
  console.log('Verified copying, ten localized app examples, directory search, filter reset, time, retail and file diagrams, and thumbnail recovery.');
}

check().catch(error => { console.error(error); process.exitCode = 1; });
