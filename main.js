// main.js: small helpers for the page. Everything is optional; the page
// still reads fine if this file fails to load.

(function () {
  "use strict";

  // Tells the CSS that JS is running (so reveal animations only hide things when they can be shown again).
  document.documentElement.classList.add("js");

  // ---------- Footer year ----------
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Mobile menu ----------
  var header = document.getElementById("site-header");
  var toggle = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    header.classList.toggle("menu-open", open);
  }

  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  // Esc closes the menu and gives focus back to the button.
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  // Picking a link closes the menu.
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });

  // Tabbing out of the header closes the menu so it doesn't cover the page.
  header.addEventListener("focusout", function (e) {
    if (!header.contains(e.relatedTarget)) setMenu(false);
  });

  // Growing the window past the mobile size resets the menu.
  var wide = window.matchMedia("(min-width: 901px)");
  if (wide.addEventListener) {
    wide.addEventListener("change", function (e) { if (e.matches) setMenu(false); });
  }

  // ---------- Skills tabs ----------
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));

  function selectTab(tab, moveFocus) {
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute("aria-selected", selected ? "true" : "false");
      t.tabIndex = selected ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !selected;
    });
    if (moveFocus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab, false); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        selectTab(next, true);
      }
    });
  });

  // ---------- Scroll reveal (fade up) ----------
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !reduceMotion) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    // No observer or reduced motion: just show everything.
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  // ---------- Header colour swap (dark over dark sections, white over white ones) ----------
  var themed = Array.prototype.slice.call(document.querySelectorAll("[data-theme]"));

  function updateHeader() {
    var y = header.offsetHeight + 1; // the first pixel just below the header
    var theme = "light"; // gaps between sections are white
    themed.forEach(function (sec) {
      var r = sec.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) theme = sec.getAttribute("data-theme");
    });
    header.classList.toggle("is-light", theme === "light");
  }

  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", updateHeader);
  updateHeader();
  // Re-check once fonts and images have loaded, since they can move section edges.
  window.addEventListener("load", updateHeader);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateHeader);
})();
