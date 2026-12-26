// Run against the preview with Playwright and Chromium installed.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const origin = process.env.STANDARD_PREVIEW_URL || 'http://localhost:3000';
const routes = ['/', '/apps/', '/billing/', '/intl/de/billing/', '/blog/', '/blog/what-is-llm/',
  '/use-cases/sales-pipeline/', '/technical/', '/contact/', '/resources/', '/hosting/', '/downloads/',
  '/resources/already-using/data-science/', '/features/ai-search/', '/integrations/channels/',
  '/intl/pt/integrations/channels/email/', '/integrations/enterprise/', '/intl/de/integrations/enterprise/project/',
  '/intl/ru/general-bots/llm/', '/lite/', '/404.html'];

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
      const search = page.locator('main a[data-i18n="feature.ai-search"]').first();
      assert.equal(await search.getAttribute('href'), '/intl/pt/features/ai-search/');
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
      const resources = page.locator('a[data-edition-link="/resources/"]');
      await resources.first().waitFor({ state: 'attached' });
      if (!await resources.first().isVisible()) await page.locator('[data-mobile-menu]').click();
      await page.locator('a[data-edition-link="/resources/"]:visible').click();
      await page.waitForURL('**/intl/de/resources/');
      assert.equal(await page.locator('main a[href*="basic-course"]').getAttribute('href'),
        '/intl/de/resources/community/basic-course/');
      await page.locator('main a[href*="basic-course"]').click();
      await page.waitForURL('**/intl/de/resources/community/basic-course/');
      await page.locator('.counts input[value="11"]').check();
      assert.equal(await page.locator('[data-left]').first().textContent(), '1');
      assert.equal(await page.locator('.lesson code [data-workshop-booked]').textContent(), '11');
      await page.locator('.counts input[value="12"]').check();
      assert.ok(await page.locator('[data-full]').isVisible());
      assert.equal(await page.locator('.seat-map use[href$="#booked"]').count(), 12);
      await page.locator('a[data-edition-link="/contact/#demo"]').first().waitFor({ state: 'attached' });
      if (!await page.locator('a[data-edition-link="/contact/#demo"]').first().isVisible()) {
        await page.locator('[data-mobile-menu]').click();
      }
      await page.locator('a[data-edition-link="/contact/#demo"]:visible').click();
      await page.waitForURL('**/intl/de/contact/#demo');
      const draft = new URL(await page.locator('[data-demo-draft]').getAttribute('href'));
      assert.equal(draft.searchParams.get('body'), (await page.locator('.desk-contact li').allTextContents()).join('\r\n\r\n'));
      await page.goto(new URL('/features/ai-search/?lang=pt&origin=help#example', origin).href);
      await page.waitForURL('**/intl/pt/features/ai-search/?origin=help#example');
      await page.locator('#example summary').focus();
      await page.keyboard.press('Enter');
      assert.ok(await page.locator('#example details p').isVisible());
      await page.locator('.gb-language-control summary').click();
      await page.locator('.gb-language-menu button[data-lang="ja"]').click();
      await page.waitForURL('**/intl/ja/features/ai-search/?origin=help#example');
      assert.equal(await page.locator('.feature-flow svg use').count(), 3);
      await page.goto(new URL('/integrations/channels/whatsapp/?lang=es&origin=help#gridWA', origin).href);
      await page.waitForURL('**/intl/es/integrations/channels/whatsapp/?origin=help#gridWA');
      await page.locator('#gridWA summary').focus();
      await page.keyboard.press('Enter');
      assert.ok(await page.locator('#gridWA details p').isVisible());
      await page.locator('.gb-language-control summary').click();
      await page.locator('.gb-language-menu button[data-lang="pt"]').click();
      await page.waitForURL('**/intl/pt/integrations/channels/whatsapp/?origin=help#gridWA');
      await page.locator('.st-kicker[href$="/integrations/channels/"]').click();
      await page.waitForURL('**/intl/pt/integrations/channels/');
      assert.equal(await page.locator('a.topic[href^="/intl/pt/integrations/channels/"]').count(), 9);
      await page.goto(new URL('/integrations/enterprise/sharepoint/?lang=de&origin=help#gridSP', origin).href);
      await page.waitForURL('**/intl/de/integrations/enterprise/sharepoint/?origin=help#gridSP');
      assert.equal(await page.locator('#gridSP tbody tr').last().locator('td').textContent(), '12 Stück');
      await page.locator('#gridSP summary').focus();
      await page.keyboard.press('Enter');
      assert.match(await page.locator('#gridSP details[open] p').innerText(), /BX-04/);
      await page.goto(new URL('/integrations/team-work/whatsapp-facebook-workplace/?lang=pt&ref=old#gridWP', origin).href);
      await page.waitForURL('**/intl/pt/integrations/team-work/whatsapp-facebook-workplace/?ref=old#gridWP');
      assert.match(await page.locator('.st-case-top p').innerText(), /maio de 2026/);
      await page.locator('#gridWP summary').focus();
      await page.keyboard.press('Enter');
      assert.ok(await page.locator('#gridWP details blockquote').isVisible());
      await page.locator('.gb-language-control summary').click();
      await page.locator('.gb-language-menu button[data-lang="ja"]').click();
      await page.waitForURL('**/intl/ja/integrations/team-work/whatsapp-facebook-workplace/?ref=old#gridWP');
      assert.equal(await page.locator('#gridWP figure').count(), 2);
      // Old language links and cached dictionaries must still open a complete localized page.
      await page.addInitScript(() => {
        localStorage.setItem('gb_translations_es_v5', JSON.stringify({ 'gb.nav.menu': 'Menú' }));
        document.addEventListener('gb-i18n-ready', () => {
          window.firstRelatedLink = document.querySelector('.related-post-card')?.pathname;
          window.firstRelatedTitle = document.title;
        }, { once: true });
      });
      await page.goto(new URL('/integrations/finance/?lang=es', origin).href, { waitUntil: 'domcontentloaded' });
      await page.waitForURL('**/intl/es/integrations/finance/');
      await page.waitForFunction(() => window.gbT && document.documentElement.lang === 'es');
      assert.match(await page.evaluate(() => window.firstRelatedLink), /^\/intl\/es\/blog\//);
      assert.equal(await page.title(), 'Servicios financieros | General Bots');
      assert.equal(await page.evaluate(() => window.firstRelatedTitle), await page.title());
      assert.equal(await page.locator('meta[property="og:title"]').getAttribute('content'), await page.title());
      assert.equal(await page.locator('meta[property="og:locale"]').getAttribute('content'), 'es_ES');
      await page.locator('footer a[data-edition-link="/terms/"]').click();
      await page.waitForURL('**/intl/es/terms/');
      assert.equal(await page.locator('#packages').textContent(), 'Paquetes de Rust (Cargo)');
      assert.equal(await page.locator('main tbody tr').count(), 75);
      await page.locator('.gb-language-control summary').click();
      await page.locator('.gb-language-menu button[data-lang="pt"]').click();
      await page.waitForURL('**/intl/pt/terms/');
      assert.equal(await page.locator('[data-i18n="terms.package.botbanking"]').innerText(), 'Integração bancária');
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),
        'https://standard.generalbots.org/intl/pt/terms/');
      await page.close();
    }
  } finally {
    await browser.close();
  }
  console.log('Verified header alignment, language routing and reduced-motion contrast on desktop and mobile.');
}

check().catch(error => { console.error(error); process.exitCode = 1; });
