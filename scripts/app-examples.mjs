// Text lives in the page, so the static language editions also work without scripts.
export function appExample(id, labels, guideText) {
  if (!labels) return '';
  const t = key => guideText('sample_' + key, labels[key]);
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
