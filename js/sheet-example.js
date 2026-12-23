'use strict';

// A local example only. The workbook preview and the page share the same input values.
(() => {
  const sample = document.querySelector('.app-budget');
  if (!sample) return;

  const slider = sample.querySelector('input');
  const planLabel = sample.querySelector('[data-plan]');
  const plan = Number(planLabel.textContent);
  const actual = sample.querySelector('[data-actual]');
  const difference = sample.querySelector('output');
  const bar = sample.querySelector('[data-bar]');
  const locale = document.documentElement.lang;
  const amount = new Intl.NumberFormat(locale);
  const signed = new Intl.NumberFormat(locale, { signDisplay: 'exceptZero' });

  function render() {
    const value = slider.valueAsNumber;
    actual.textContent = amount.format(value);
    slider.setAttribute('aria-valuetext', actual.textContent);
    bar.setAttribute('width', String(360 * value / Number(slider.max)));
    difference.value = signed.format(value - plan);
  }

  planLabel.textContent = amount.format(plan);
  slider.addEventListener('input', render);
  sample.querySelector('[data-reset]').addEventListener('click', () => {
    slider.value = slider.defaultValue;
    render();
  });
  sample.querySelector('[data-adjust]').hidden = false;
  render();
})();
