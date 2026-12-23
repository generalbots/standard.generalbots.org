import { readFileSync } from 'node:fs';

// Text lives in the page, so the static language editions also work without scripts.
export function appExample(id, labels, guideText) {
  if (!labels) return '';
  const t = key => guideText('sample_' + key, labels[key]);
  if (id === 'billing' || id === 'approvals') {
    const scenarios = id === 'billing' ? ['preview', 'new', 'linked'] : ['same', 'changed', 'unavailable'];
    return `
<section class="app-sample app-review" aria-labelledby="sample-title">
  <h3 id="sample-title">${t('title')}</h3>
  <p>${t('note')}</p>
  <div class="app-inventory">${scenarios.map((scenario, index) => `
    <details${index === 0 ? ' open' : ''}>
      <summary>
        <svg viewBox="0 0 120 80" width="120" height="80" aria-hidden="true" focusable="false"><use href="/img/standard/review-cases.svg#${scenario}"></use></svg>
        <span class="app-bin"><b>${t(scenario)}</b><strong>${t(scenario + '_value')}</strong></span>
      </summary>
      <p>${t(scenario + '_result')}</p>
    </details>`).join('')}
  </div>
</section>`;
  }
  if (id === 'canvas') {
    const chart = readFileSync(new URL('../examples/review-times.svg', import.meta.url), 'utf8').trim();
    return `
<section class="app-sample app-artifact" aria-labelledby="sample-title">
  <div>
    <h3 id="sample-title">${t('title')}</h3>
    <p>${t('note')}</p>
    <label class="app-sample-control" hidden><input type="checkbox" data-labels-inside> ${t('inside')}</label>
    <div class="app-actions">
      <a class="app-btn app-btn--primary" href="/examples/review-times.svg" download="review-times.svg" data-save-chart>${t('svg')}</a>
      <a class="app-btn" href="/examples/review-times.csv" download>${t('csv')}</a>
    </div>
  </div>
  <figure class="app-measurements">
    <div aria-hidden="true">${chart}</div>
    <figcaption>${t('caption')}</figcaption>
  </figure>
</section>`;
  }
  if (id === 'vibe') {
    const data = readFileSync(new URL('../examples/invoice-review.csv', import.meta.url), 'utf8').trim();
    const [header, ...rows] = data.split(/\r?\n/);
    if (header !== 'invoice,currency,invoiced,received') throw new Error('Unexpected invoice sample columns');
    const invoices = rows.map(row => {
      const [number, currency, billed, paid] = row.split(',');
      if (!/^A-\d+$/.test(number) || currency !== 'USD' || ![billed, paid].every(v => /^\d+\.\d{2}$/.test(v))) {
        throw new Error('Unexpected invoice sample row');
      }
      return { number, billed: Number(billed.replace('.', '')), paid: Number(paid.replace('.', '')) };
    });
    const initial = invoices.find(invoice => invoice.billed !== invoice.paid);
    if (!initial) throw new Error('The invoice sample needs an outstanding balance');
    const options = invoices.map(invoice =>
      `<option value="${invoice.number}" data-billed="${invoice.billed}" data-paid="${invoice.paid}"${invoice === initial ? ' selected' : ''}>${invoice.number}</option>`
    ).join('');
    const bar = (key, color) => `<div class="app-budget-line"><span>${t(key)}</span><strong data-amount="${key}">${initial[key] / 100} USD</strong></div>
    <svg viewBox="0 0 360 14" aria-hidden="true"><rect width="360" height="14" rx="4"/><rect data-invoice-bar="${key}" width="${360 * initial[key] / Math.max(initial.billed, initial.paid)}" height="14" rx="4" fill="${color}"/></svg>`;
    return `
<section class="app-sample app-artifact" aria-labelledby="sample-title">
  <div>
    <h3 id="sample-title">${t('title')}</h3>
    <p>${t('note')}</p>
    <label class="app-sample-control">${t('invoice')} <select id="invoice-number" data-invoices disabled>${options}</select></label>
    <div class="app-actions"><a class="app-btn" href="/examples/invoice-review.csv" download>${t('csv')}</a></div>
  </div>
  <div class="app-budget-result">
    ${bar('billed', '#9663ee')}
    ${bar('paid', '#14b89b')}
    <div class="app-budget-line app-difference"><span id="balance-label">${t('balance')}</span>
      <output for="invoice-number" aria-labelledby="balance-label">${(initial.billed - initial.paid) / 100} USD</output>
    </div>
  </div>
</section>`;
  }
  if (id === 'sheet') {
    return `
<section class="app-sample app-budget" aria-labelledby="sample-title">
  <div>
    <h3 id="sample-title">${t('title')}</h3>
    <p>${t('note')}</p>
    <div data-adjust hidden>
      <label for="actual-amount">${t('change')}</label>
      <input id="actual-amount" type="range" min="0" max="18000" step="100" value="12600">
      <button type="button" class="app-btn" data-reset>${t('reset')}</button>
    </div>
  </div>
  <div class="app-budget-result">
    <div class="app-budget-line"><span>B4 · ${t('plan')}</span><strong data-plan>12000</strong></div>
    <svg viewBox="0 0 360 14" aria-hidden="true"><rect width="360" height="14" rx="4"/><rect width="240" height="14" rx="4" fill="#9663ee"/></svg>
    <div class="app-budget-line"><span>C4 · ${t('actual')}</span><strong data-actual>12600</strong></div>
    <svg viewBox="0 0 360 14" aria-hidden="true"><rect width="360" height="14" rx="4"/><rect data-bar width="252" height="14" rx="4" fill="#14b89b"/></svg>
    <div class="app-budget-line app-difference"><span id="difference-label">D4 · ${t('difference')} <code>=C4-B4</code></span>
      <output for="actual-amount" aria-labelledby="difference-label">+600</output>
    </div>
  </div>
</section>`;
  }
  if (id === 'tasks') {
    const bins = [['A', '18', 'counted'], ['B', '0', 'empty'], ['C', '—', 'unknown']];
    return `
<section class="app-sample" aria-labelledby="sample-title">
  <h3 id="sample-title">${t('title')}</h3>
  <p>${t('note')}</p>
  <div class="app-inventory">${bins.map(([bin, quantity, status]) => `
    <details name="stock-example">
      <summary>
        <svg viewBox="0 0 120 80" width="120" height="80" aria-hidden="true"><use href="/img/standard/inventory.svg#${status}"></use></svg>
        <span class="app-bin"><b>${t('bin')} ${bin}</b><span>${t('quantity')} <strong>${quantity}</strong></span></span>
      </summary>
      <p>${t(status)}</p>
    </details>`).join('')}
  </div>
</section>`;
  }
  throw new Error('Missing sample template for ' + id);
}
