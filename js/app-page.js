"use strict";

(function () {
  var copy = document.querySelector('[data-copy-prompt]');
  if (copy) {
    var request = document.querySelector('.app-prompt blockquote');
    var status = document.querySelector('.app-copy-row [role="status"]');
    var reset;
    copy.parentElement.hidden = false;
    copy.addEventListener('click', async function () {
      clearTimeout(reset);
      status.textContent = '';
      try {
        await navigator.clipboard.writeText(request.textContent.trim());
        status.textContent = status.dataset.success;
        reset = setTimeout(function () { status.textContent = ''; }, 3000);
      } catch {
        var selection = window.getSelection();
        var range = document.createRange();
        range.selectNodeContents(request);
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = status.dataset.fallback;
      }
    });
  }

  var input = document.getElementById("capabilitySearch");
  var clear = document.getElementById("capabilityClear");
  var empty = document.getElementById("capabilityEmpty");
  var count = document.getElementById("capabilityCount");
  if (!input) return;

  var items = Array.prototype.slice.call(document.querySelectorAll("[data-capability]"));
  var groups = Array.prototype.slice.call(document.querySelectorAll("[data-cap-group]"));
  var total = items.length;

  function searchable(value) {
    // Fold Latin accents without discarding voicing marks in Japanese.
    return value.toLowerCase().normalize("NFD").replace(/([a-z])\p{M}+/gu, "$1");
  }

  function updateCount(shown) {
    if (!count) return;
    var template = count.getAttribute("data-template") || "%shown of %total capabilities";
    count.textContent = template
      .replace(/%shown%/g, shown)
      .replace(/%total%/g, total)
      .replace(/%shown/g, shown)
      .replace(/%total/g, total);
  }

  function filter() {
    var query = searchable(input.value.trim());
    var shown = 0;
    groups.forEach(function (group) {
      var matchGroup = searchable(group.querySelector("h3").textContent).includes(query);
      var matching = 0;
      group.querySelectorAll("[data-capability]").forEach(function (item) {
        item.hidden = !matchGroup && !searchable(item.textContent).includes(query);
        if (!item.hidden) matching += 1;
      });
      group.hidden = matching === 0;
      group.querySelector(".app-count").textContent = matching;
      shown += matching;
    });
    if (empty) empty.hidden = shown !== 0;
    updateCount(shown);
  }

  input.addEventListener("input", filter);
  if (clear) {
    clear.addEventListener("click", function () {
      input.value = "";
      filter();
      input.focus();
    });
  }
  filter();
  document.addEventListener("gb-i18n-ready", filter);
  document.documentElement.classList.add("app-page-js");

  var links = Array.prototype.slice.call(document.querySelectorAll(".app-toc a[href^='#']"));
  if ("IntersectionObserver" in window && links.length) {
    var byId = {};
    links.forEach(function (link) { byId[link.getAttribute("href").slice(1)] = link; });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) { link.removeAttribute("aria-current"); });
        var active = byId[entry.target.id];
        if (active) active.setAttribute("aria-current", "location");
      });
    }, { rootMargin: "-20% 0px -70% 0px", threshold: 0 });
    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }
})();
