'use strict';

// The two guides share a sample quantity through their localized URLs.
// Use only catalog choices, never a supplied amount or a real customer record.
(() => {
  const sample = document.querySelector('[data-quote]');
  if (!sample) return;
  const quote = JSON.parse(sample.dataset.quote);
  const language = document.documentElement.lang;
  const currency = new Intl.NumberFormat(language, {
    style: 'currency', currency: 'USD', currencyDisplay: 'code', minimumFractionDigits: 0
  });
  const percent = new Intl.NumberFormat(language, { style: 'percent' });
  const select = sample.querySelector('#mugs');
  const choices = [...sample.querySelectorAll('input[name="stage"]')];
  const link = sample.querySelector('[data-sale-link]');
  const url = new URL(location.href);
  const requested = Number(url.searchParams.get('mugs'));
  let quantity = quote.quantities.includes(requested) ? requested : quote.quantity;
  const setValue = (key, value) => {
    sample.querySelector(`[data-sale="${key}"]`).textContent = value;
  };

  function update() {
    const sets = quantity / quote.perSet;
    const total = sets * quote.set;
    let result = total;
    if (select) {
      setValue('single', quantity + ' × ' + currency.format(quote.unit));
      setValue('sets', sets + ' × ' + currency.format(quote.set));
      setValue('saving', currency.format(quantity * quote.unit - total));
    } else {
      const stage = choices.find(input => input.checked);
      // Won deals leave the open forecast, while the deal value is unchanged.
      const weight = Number(stage.dataset.weight);
      setValue('quantity', quantity);
      setValue('deal', currency.format(total));
      setValue('weight', percent.format(weight / 100));
      sample.querySelector('[data-weight-bar]').setAttribute('width', 360 * weight / 100);
      result = total * weight / 100;
    }
    sample.querySelector('output').value = currency.format(result);
    const destination = new URL(link.href);
    destination.searchParams.set('mugs', quantity);
    link.href = destination.href;
  }

  if (select) {
    select.value = String(quantity);
    select.disabled = false;
  } else {
    const chosen = choices.find(input => input.value === url.searchParams.get('stage'));
    if (chosen) chosen.checked = true;
    sample.querySelector('fieldset').disabled = false;
  }
  sample.addEventListener('change', () => {
    const current = new URL(location.href);
    if (select) quantity = Number(select.value);
    else current.searchParams.set('stage', choices.find(input => input.checked).value);
    current.searchParams.set('mugs', quantity);
    update();
    history.replaceState(history.state, '', current);
  });
  update();
})();
