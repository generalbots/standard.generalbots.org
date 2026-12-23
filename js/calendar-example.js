'use strict';

// Minutes on one local day. Match botcalendar's strict interval boundaries.
// This example uses fictional events and does not read or write any calendar.
(() => {
  const sample = document.querySelector('.app-rehearsal');
  if (!sample) return;
  const input = sample.querySelector('#fitting-start');
  const startLabel = sample.querySelector('[data-start]');
  const duration = sample.querySelector('[data-duration]');
  const free = sample.querySelector('[data-free]');
  const minutes = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'unit', unit: 'minute', unitDisplay: 'long'
  });
  const time = value => Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
  const rehearsal = { start: 870, end: 930 };
  const pixelsPerMinute = 3;
  const requested = new URL(location.href).searchParams.get('fitting');
  if (requested !== null) {
    const value = Number(requested);
    if (value >= Number(input.min) && value <= Number(input.max) && value % Number(input.step) === 0) {
      input.value = String(value);
    }
  }

  function draw() {
    const start = input.valueAsNumber;
    const end = start + 30;
    const commonStart = Math.max(start, rehearsal.start);
    const overlap = Math.max(0, Math.min(end, rehearsal.end) - commonStart);
    const x = value => (value - Number(input.min)) * pixelsPerMinute;
    sample.querySelector('[data-slot]').setAttribute('x', x(start));
    const intersection = sample.querySelector('[data-overlap]');
    intersection.setAttribute('x', x(commonStart));
    intersection.setAttribute('width', overlap * pixelsPerMinute);
    input.setAttribute('aria-valuetext', time(start));
    if (startLabel) startLabel.textContent = time(start);
    sample.querySelector('[data-period]').textContent = time(start) + '–' + time(end);
    duration.textContent = minutes.format(overlap);
    duration.hidden = overlap === 0;
    free.hidden = overlap !== 0;
  }

  input.addEventListener('input', draw);
  // The language menu keeps the query string when switching editions.
  input.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('fitting', input.value);
    history.replaceState(history.state, '', url);
  });
  draw();
  sample.querySelector('[data-adjust]').hidden = false;
})();
