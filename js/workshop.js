// A local illustration of the three examples. No prompts, scripts or formulas are executed.
(() => {
  const exercise = document.querySelector('[data-guide]');
  if (!exercise) return;
  const options = exercise.querySelector('fieldset');
  const seats = exercise.querySelectorAll('.seat-map use');
  const percent = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'percent', maximumFractionDigits: 2
  });

  function update() {
    const booked = Number(options.querySelector(':checked').value);
    const available = seats.length - booked;
    seats.forEach((seat, i) => {
      const state = i < booked ? 'booked' : 'free';
      seat.setAttribute('href', '/img/standard/workshop.svg#' + state);
    });
    exercise.querySelectorAll('[data-workshop-booked]').forEach(n => { n.textContent = booked; });
    exercise.querySelectorAll('[data-left]').forEach(n => { n.textContent = available; });
    if (exercise.dataset.guide === 'basic') {
      exercise.querySelector('[data-open]').hidden = available <= 0;
      exercise.querySelector('[data-full]').hidden = available > 0;
    }
    if (exercise.dataset.guide === 'science') {
      // Group B has four bookings and no free seats.
      exercise.querySelector('[data-rate]').textContent = percent.format((booked + 4) / (seats.length + 4));
    }
  }

  options.addEventListener('change', update);
  window.addEventListener('pageshow', update);
  update();
  options.hidden = false;
})();
