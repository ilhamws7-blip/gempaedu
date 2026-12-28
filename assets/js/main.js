/* =========================================================
   GempaEdu — Beranda
   ========================================================= */
(function () {
  "use strict";

  function renderExpertise() {
    var mount = document.getElementById("expertise-grid");
    if (!mount || !window.GEMPA_DATA) return;

    mount.innerHTML = window.GEMPA_DATA.expertise.map(function (item) {
      var t = window.GempaUI.tone(item.tone);
      return (
        '<a href="' + item.href + '" class="reveal group block rounded-2xl border border-slate-200/80 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-soft">' +
          '<div class="flex items-start justify-between">' +
            '<span class="flex h-11 w-11 items-center justify-center rounded-xl ' + t.icon + '"><i data-lucide="' + item.icon + '" class="h-5 w-5"></i></span>' +
            '<i data-lucide="arrow-up-right" class="h-4 w-4 text-slate-300 transition group-hover:text-blue-600"></i>' +
          "</div>" +
          '<h3 class="mt-4 font-display text-[15px] font-bold text-navy-900">' + item.title + "</h3>" +
          '<p class="mt-1.5 text-[12.5px] leading-relaxed text-slate-500">' + item.desc + "</p>" +
        "</a>"
      );
    }).join("");
  }

  function renderFeatured() {
    var mount = document.getElementById("featured-materials");
    if (!mount || !window.GempaStore || !window.GempaUI) return;

    var preferred = ["mengenal-gempa-bumi", "gelombang-seismik", "drop-cover-hold-on"];
    var materials = window.GempaStore.getMaterials();
    var featured = preferred
      .map(function (slug) {
        return materials.find(function (m) { return m.slug === slug; });
      })
      .filter(Boolean);

    if (featured.length < 3) {
      materials.forEach(function (m) {
        if (featured.length < 3 && featured.indexOf(m) === -1) featured.push(m);
      });
    }

    mount.innerHTML = featured.slice(0, 3).map(function (m) {
      return window.GempaUI.materialCard(m);
    }).join("");
  }

  function initDemoActions() {
    document.querySelectorAll("[data-demo-action]").forEach(function (el) {
      el.addEventListener("click", function (event) {
        event.preventDefault();
        if (window.showToast) window.showToast(el.getAttribute("data-demo-action"), "info");
      });
    });
  }

  function init() {
    renderExpertise();
    renderFeatured();
    initDemoActions();
    if (window.lucide) window.lucide.createIcons();

    // Linimasa gempa: tombol geser kiri/kanan
    var linimasa = document.getElementById("linimasa-track");
    if (linimasa) {
      var prev = document.getElementById("linimasa-prev");
      var next = document.getElementById("linimasa-next");
      if (prev) prev.addEventListener("click", function () { linimasa.scrollBy({ left: -304, behavior: "smooth" }); });
      if (next) next.addEventListener("click", function () { linimasa.scrollBy({ left: 304, behavior: "smooth" }); });
    }

    // Render ulang materi unggulan saat data segar datang dari Supabase.
    document.addEventListener("gempa:sync", function (event) {
      if (event.detail && event.detail.section === "materials") renderFeatured();
    });

    // Re-observe cards injected after the shared reveal observer ran.
    var injected = document.querySelectorAll(".reveal:not(.is-visible)");
    if ("IntersectionObserver" in window && injected.length) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });
      injected.forEach(function (node) { observer.observe(node); });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
