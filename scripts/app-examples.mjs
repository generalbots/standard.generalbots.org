import { readFileSync } from 'node:fs';

// Text lives in the page, so the static language editions also work without scripts.
export function appExample(id, labels, guideText) {
  if (!labels) return '';
  const t = key => guideText('sample_' + key, labels[key]);
  if (id === 'products' || id === 'crm') {
    // Both guides use the same fictional price list. Only whole sets are offered.
    const quote = { quantities: [24, 48, 72, 96], quantity: 48, perSet: 6, unit: 25, set: 135 };
    const count = quote.quantity;
    const sets = count / quote.perSet;
    const total = sets * quote.set;
    const catalog = id === 'products';
    const stages = [['proposal', 50], ['negotiation', 75], ['won', 0]];
    const choice = catalog
      ? `<label class="app-sample-control">${t('quantity')}
        <select id="mugs" disabled>${quote.quantities.map(q => `<option${q === count ? ' selected' : ''}>${q}</option>`).join('')}</select>
      </label>`
      : `<fieldset class="app-stage-options" disabled>
        <legend>${t('stage')}</legend>
        ${stages.map(([key, weight], i) => `<label><input name="stage" type="radio" value="${key}" data-weight="${weight}"${i === 0 ? ' checked' : ''}> ${t(key)}</label>`).join('')}
      </fieldset>`;
    const row = (key, value) => `<div class="app-budget-line">${t(key)}<strong data-sale="${key}">${value}</strong></div>`;
    const results = catalog
      ? `<img src="/img/standard/mug-set.svg" alt="" width="360" height="82" loading="lazy">
        ${row('single', `${count} × ${quote.unit} USD`)}
        ${row('sets', `${sets} × ${quote.set} USD`)}
        ${row('saving', `${count * quote.unit - total} USD`)}`
      : `${row('quantity', count)}
        ${row('deal', total + ' USD')}
        ${row('weight', stages[0][1] + '%')}
        <svg viewBox="0 0 360 24" aria-hidden="true">
          <defs><linearGradient id="forecast-spectrum" gradientUnits="userSpaceOnUse" x2="270">
            <stop stop-color="#9864ea"/><stop offset=".55" stop-color="#567fed"/><stop offset="1" stop-color="#09988d"/>
          </linearGradient></defs>
          <rect width="360" height="24" rx="5"/>
          <rect data-weight-bar width="${360 * stages[0][1] / 100}" height="24" rx="5" fill="url(#forecast-spectrum)"/>
          <path d="M90 0v24m90-24v24m90-24v24" stroke="var(--id-canvas)" stroke-width="3"/>
        </svg>`;
    return `
<section class="app-sample app-artifact app-sales" data-quote='${JSON.stringify(quote)}' aria-labelledby="sample-title">
  <div>
    <h3 id="sample-title">${t('title')}</h3>
    <p>${t('note')}</p>
    ${choice}
    <div class="app-actions"><a class="app-btn" data-sale-link href="/${catalog ? 'crm' : 'products'}/#sample-title">${t('next')}</a></div>
  </div>
  <div class="app-budget-result">
    ${results}
    <div class="app-budget-line app-difference"><span id="sale-label">${t('total')}</span>
      <output aria-labelledby="sale-label">${catalog ? total : total * stages[0][1] / 100} USD</output>
    </div>
  </div>
</section>`;
  }
  if (id === 'calendar') {
    return `
<section class="app-sample app-budget app-rehearsal" aria-labelledby="sample-title">
  <div>
    <h3 id="sample-title">${t('title')}</h3>
    <p>${t('note')}</p>
    <div data-adjust hidden>
      <label class="app-budget-line" for="fitting-start">${t('start')}<strong data-start aria-hidden="true">15:15</strong></label>
      <input type="range" id="fitting-start" min="840" max="930" step="15" value="915" aria-valuetext="15:15">
      <div class="app-budget-line app-time-scale" aria-hidden="true"><span>14:00</span><span>14:30</span><span>15:00</span><span>15:30</span></div>
    </div>
    <div class="app-actions"><a class="app-btn" href="/mail/#sample-title">${t('next')}</a></div>
  </div>
  <div class="app-budget-result">
    <div class="app-budget-line">${t('rehearsal')}<strong>14:30–15:30</strong></div>
    <svg viewBox="0 0 360 102" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="collision" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="8" height="8" fill="#ffbd57"/><path d="M1 0V8" stroke="#542349" stroke-width="3"/>
        </pattern>
      </defs>
      <rect width="360" height="102" rx="9" fill="#281d47"/>
      <path d="M45 4V98 M90 4V98 M135 4V98 M180 4V98 M225 4V98 M270 4V98 M315 4V98" stroke="#554674" stroke-dasharray="3 3"/>
      <rect x="90" y="13" width="180" height="30" rx="5" fill="#b995ff"/>
      <rect data-slot x="225" y="59" width="90" height="30" rx="5" fill="#71dece"/>
      <rect data-overlap x="225" y="13" width="45" height="76" fill="url(#collision)"/>
    </svg>
    <div class="app-budget-line">${t('fitting')}<strong data-period>15:15–15:45</strong></div>
    <div class="app-budget-line app-difference">
      <span id="overlap-label">${t('overlap')}</span>
      <output for="fitting-start" aria-labelledby="overlap-label"><span data-duration>${t('initial')}</span><span data-free hidden>${t('free')}</span></output>
    </div>
  </div>
</section>`;
  }
  const review = {
    automations: ['delivery-run', ['load', 'check', 'send']],
    drive: ['file-recovery', ['changed', 'deleted', 'occupied'], '/apps/#dir-system'],
    billing: ['review-cases', ['preview', 'new', 'linked']],
    approvals: ['review-cases', ['same', 'changed', 'unavailable']],
    mail: ['mail-routes', ['reply', 'all', 'forward'], '/calendar/#sample-title'],
    meet: ['meeting-share', ['window', 'screen', 'stop'], '/slides/#interface'],
    paper: ['writing-review', ['original', 'promise', 'estimate'], '/docs/#interface'],
  }[id];
  if (review) {
    const [graphic, scenarios, next] = review;
    return `
<section class="app-sample app-review" aria-labelledby="sample-title">
  <h3 id="sample-title">${t('title')}</h3>
  <p>${t('note')}</p>
  <div class="app-inventory">${scenarios.map((scenario, index) => `
    <details${index === 0 ? ' open' : ''}>
      <summary>
        <svg viewBox="0 0 120 80" width="120" height="80" aria-hidden="true" focusable="false"><use href="/img/standard/${graphic}.svg#${scenario}"></use></svg>
        <span class="app-bin"><b>${t(scenario)}</b><strong>${t(scenario + '_value')}</strong></span>
      </summary>
      <p>${t(scenario + '_result')}</p>
    </details>`).join('')}
  </div>${next ? `
  <div class="app-actions"><a class="app-btn" href="${next}">${t('next')}</a></div>` : ''}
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
