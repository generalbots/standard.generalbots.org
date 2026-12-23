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

  function text(key, fallback) {
    if (typeof window.gbT === "function") return window.gbT(key, fallback);
    if (window.i18n && typeof window.i18n.t === "function") {
      var value = window.i18n.t(key);
      return value === key ? fallback : value;
    }
    return fallback;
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
    var query = String(input.value || "").trim().toLowerCase();
    var shown = 0;
    items.forEach(function (item) {
      var visible = !query || String(item.textContent || "").toLowerCase().indexOf(query) !== -1;
      item.hidden = !visible;
      if (visible) shown += 1;
    });
    groups.forEach(function (group) {
      var visible = group.querySelector("[data-capability]:not([hidden])");
      group.hidden = !visible;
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
  updateCount(total);
  document.addEventListener("gb-i18n-ready", function () {
    var visible = items.filter(function (item) { return !item.hidden; }).length;
    updateCount(visible);
  });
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
