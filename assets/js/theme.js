/* =========================================================
   GempaEdu — Sistem tema (3 tema)
   emerald (default) | sage | deep
   Tema dipilih via dropdown, tersimpan di localStorage,
   dan dipulihkan otomatis saat kunjungan berikutnya
   (pra-paint: snippet inline di <head> tiap halaman).
   Nilai lama (forest/midnight/paper) dimigrasikan otomatis.
   ========================================================= */
(function () {
  "use strict";

  var THEME_KEY = "gempa_theme_v1";
  var VALID = ["emerald", "sage", "deep"];
  var LEGACY = { forest: "emerald", midnight: "sage", paper: "deep" };

  function normalizeTheme(name) {
    if (LEGACY[name]) name = LEGACY[name];
    return VALID.indexOf(name) >= 0 ? name : "emerald";
  }

  function applyTheme(name) {
    name = normalizeTheme(name);
    document.documentElement.setAttribute("data-theme", name);
    try { localStorage.setItem(THEME_KEY, name); } catch (err) { /* noop */ }
    document.querySelectorAll("[data-theme-opt]").forEach(function (btn) {
      var active = btn.getAttribute("data-theme-opt") === name;
      var check = btn.querySelector(".theme-check");
      btn.classList.toggle("bg-emerald-50", active);
      btn.classList.toggle("text-emerald-700", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      if (check) check.classList.toggle("opacity-0", !active);
    });
  }

  function savedTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (err) { return null; }
  }

  function initThemeDropdown() {
    var toggle = document.getElementById("theme-toggle");
    var menu = document.getElementById("theme-menu");
    applyTheme(savedTheme() || "emerald");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var hidden = menu.classList.toggle("hidden");
      toggle.setAttribute("aria-expanded", hidden ? "false" : "true");
    });

    document.addEventListener("click", function (e) {
      if (menu.classList.contains("hidden")) return;
      if (menu.contains(e.target) || toggle.contains(e.target)) return;
      menu.classList.add("hidden");
      toggle.setAttribute("aria-expanded", "false");
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || menu.classList.contains("hidden")) return;
      menu.classList.add("hidden");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    });

    menu.querySelectorAll("[data-theme-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyTheme(btn.getAttribute("data-theme-opt"));
        menu.classList.add("hidden");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      });
    });
  }

  window.GempaTheme = {
    apply: applyTheme,
    themes: VALID.slice(),
    normalize: normalizeTheme
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initThemeDropdown);
  } else {
    initThemeDropdown();
  }
})();
