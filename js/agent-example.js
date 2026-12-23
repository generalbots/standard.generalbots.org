'use strict';

// These examples use the published fixtures only. No agent or account is needed.
(() => {
  const sample = document.querySelector('.app-artifact');
  if (!sample) return;

  const toggle = sample.querySelector('[data-labels-inside]');
  if (toggle) {
    const chart = sample.querySelector('.app-measurements svg');
    const save = sample.querySelector('[data-save-chart]');
    const original = save.getAttribute('href');
    const values = [...chart.querySelectorAll('text')]
      .filter(node => /^\d+$/.test(node.textContent))
      .map(node => ({ node, y: Number(node.getAttribute('y')) }));

    function positionLabels() {
      // Canvas imports absolute coordinates. SVG transforms would flatten the whole chart.
      for (const { node, y } of values) {
        node.setAttribute('y', toggle.checked ? y + 30 : y);
        node.setAttribute('fill', toggle.checked ? '#211638' : '#ffffff');
      }
      save.href = toggle.checked
        ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(chart))
        : original;
    }
    toggle.addEventListener('change', positionLabels);
    toggle.parentElement.hidden = false;
    positionLabels();
  }

  const invoices = sample.querySelector('[data-invoices]');
  if (invoices) {
    const money = new Intl.NumberFormat(document.documentElement.lang, {
      style: 'currency', currency: 'USD', currencyDisplay: 'code', minimumFractionDigits: 0
    });

    function reviewInvoice() {
      const row = invoices.selectedOptions[0].dataset;
      const scale = Math.max(Number(row.billed), Number(row.paid), 1);
      for (const amount of sample.querySelectorAll('[data-amount]')) {
        const cents = Number(row[amount.dataset.amount]);
        amount.textContent = money.format(cents / 100);
        const bar = sample.querySelector(`[data-invoice-bar="${amount.dataset.amount}"]`);
        bar.setAttribute('width', 360 * cents / scale);
      }
      sample.querySelector('output').value = money.format((row.billed - row.paid) / 100);
    }
    invoices.disabled = false;
    invoices.addEventListener('change', reviewInvoice);
    reviewInvoice();
  }
})();
