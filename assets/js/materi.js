/* =========================================================
   GempaEdu — Halaman Materi & Detail
   ========================================================= */
(function () {
  "use strict";

  var state = { query: "", category: "all" };
  var listView, detailView, gridEl, emptyEl, countEl, searchEl, sidebarEl, progressWrap, progressBar;
  var revealing = null;

  function materials() {
    return window.GempaStore.getMaterials();
  }

  function completedCount() {
    var done = window.GempaStore.getCompleted();
    return materials().filter(function (m) { return done.indexOf(m.slug) >= 0; }).length;
  }

  function setIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

  function clearHash() {
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (err) {
      location.hash = "";
    }
  }

  function revealNodes(scope) {
    var nodes = (scope || document).querySelectorAll(".reveal:not(.is-visible)");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (node) { node.classList.add("is-visible"); });
      return;
    }
    if (revealing) revealing.disconnect();
    revealing = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealing.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    nodes.forEach(function (node) { revealing.observe(node); });
  }

  /* ---------------- Sidebar (list) ---------------- */
  function sidebarListHTML() {
    var all = materials();
    var done = completedCount();
    var pct = all.length ? Math.round((done / all.length) * 100) : 0;
    var cats = window.GEMPA_DATA.categories;

    var buttons = [
      { id: "all", label: "Semua Materi", icon: "library", count: all.length }
    ].concat(cats.map(function (cat) {
      return {
        id: cat.id,
        label: cat.label,
        icon: cat.icon,
        count: all.filter(function (m) { return m.category === cat.id; }).length
      };
    }));

    var nav = buttons.map(function (item) {
      var active = state.category === item.id;
      return (
        '<button type="button" data-category="' + item.id + '" class="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[12.5px] font-semibold transition ' +
        (active ? "bg-blue-50 text-blue-700 ring-1 ring-blue-100" : "text-slate-600 hover:bg-slate-50") +
        '">' +
          '<i data-lucide="' + item.icon + '" class="h-4 w-4 flex-none ' + (active ? "text-blue-600" : "text-slate-500") + '"></i>' +
          '<span class="flex-1">' + item.label + "</span>" +
          '<span class="rounded-full px-1.5 py-0.5 text-[10px] font-bold ' + (active ? "bg-white text-blue-700" : "bg-slate-100 text-slate-500") + '">' + item.count + "</span>" +
        "</button>"
      );
    }).join("");

    return (
      '<div class="space-y-4">' +
        '<div class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">' +
          '<p class="px-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-500">Kategori materi</p>' +
          '<div class="mt-2.5 space-y-0.5">' + nav + "</div>" +
        "</div>" +

        '<div class="relative overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50 p-5 shadow-lg">' +
          '<div class="hero-grid pointer-events-none absolute inset-0"></div>' +
          '<div class="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-teal-300/30 blur-2xl"></div>' +
          '<div class="relative">' +
            '<div class="flex items-center justify-between">' +
              '<p class="text-[10px] font-extrabold uppercase tracking-[0.16em] text-teal-600">Progres belajar</p>' +
              '<i data-lucide="trending-up" class="h-4 w-4 text-amber-500"></i>' +
            "</div>" +
            '<div class="mt-2 flex items-end gap-1.5"><span class="font-display text-3xl font-bold text-navy-900">' + pct + '%</span><span class="mb-1 text-[11px] text-slate-600">selesai</span></div>' +
            '<div class="mt-3 h-1.5 overflow-hidden rounded-full bg-emerald-100"><div class="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500" style="width:' + pct + '%"></div></div>' +
            '<p class="mt-2.5 text-[11px] text-slate-600">' + done + " dari " + all.length + " materi</p>" +
            (done > 0 ? '<button type="button" id="reset-progress" class="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-slate-600 transition hover:text-emerald-700"><i data-lucide="rotate-ccw" class="h-3 w-3"></i>Reset progres</button>' : "") +
          "</div>" +
        "</div>" +

        '<div class="rounded-2xl border border-amber-200/70 bg-amber-50/80 p-4">' +
          '<div class="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-700">' +
            '<i data-lucide="lightbulb" class="h-3.5 w-3.5"></i>Tips belajar' +
          "</div>" +
          '<p class="mt-2 text-[12px] leading-relaxed text-amber-900/80">Baca satu modul per sesi, lalu tandai selesai. Akhiri dengan simulasi agar konsep mitigasi menempel.</p>' +
          '<a href="simulasi.html" class="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-bold text-amber-800 hover:text-amber-950">Praktikkan sekarang <i data-lucide="arrow-right" class="h-3.5 w-3.5"></i></a>' +
        "</div>" +
      "</div>"
    );
  }

  function renderSidebarList() {
    if (!sidebarEl) return;
    sidebarEl.innerHTML = sidebarListHTML();
    sidebarEl.querySelectorAll("[data-category]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.category = btn.getAttribute("data-category");
        clearHash();
        showList();
        var anchor = document.getElementById("materi-grid");
        if (anchor) anchor.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    var reset = document.getElementById("reset-progress");
    if (reset) {
      reset.addEventListener("click", function () {
        try { localStorage.removeItem(window.GempaStore.keys.progress); } catch (err) { /* noop */ }
        if (window.GempaSupabaseSync && typeof window.GempaSupabaseSync.progress === "function") {
          window.GempaSupabaseSync.progress([]);
        }
        renderSidebarList();
        renderList();
        window.showToast("Progres belajar direset.", "info");
        setIcons();
      });
    }
    setIcons();
  }

  /* ---------------- List ---------------- */
  function filteredMaterials() {
    var q = state.query.trim().toLowerCase();
    return materials().filter(function (m) {
      var inCat = state.category === "all" || m.category === state.category;
      var haystack = (m.title + " " + m.summary + " " + m.slug + " " + (m.level || "")).toLowerCase();
      return inCat && (!q || haystack.indexOf(q) >= 0);
    });
  }

  function renderList() {
    if (!gridEl) return;
    var list = filteredMaterials();
    gridEl.innerHTML = list.map(function (m) { return window.GempaUI.materialCard(m); }).join("");
    if (countEl) countEl.textContent = String(list.length);
    if (emptyEl) emptyEl.classList.toggle("hidden", list.length > 0);
    if (gridEl) gridEl.classList.toggle("hidden", list.length === 0);
    setIcons();
    revealNodes(gridEl);

    var reset = document.getElementById("materi-reset-filter");
    if (reset) {
      reset.onclick = function () {
        state.query = "";
        state.category = "all";
        if (searchEl) searchEl.value = "";
        clearHash();
        showList();
      };
    }
  }

  function showList() {
    state.activeSlug = null;
    state.toc = [];
    if (listView) listView.classList.remove("hidden");
    if (detailView) detailView.classList.add("hidden");
    if (progressWrap) progressWrap.classList.add("hidden");
    document.title = "Materi Fisika Gempa & Mitigasi — GempaEdu";
    renderSidebarList();
    renderList();
  }

  /* ---------------- Detail ---------------- */
  function goBackToList() {
    clearHash();
    showList();
    var listTop = listView.getBoundingClientRect().top + window.scrollY - 120;
    window.scrollTo({ top: Math.max(listTop, 0), behavior: "smooth" });
  }

  function buildTOC(content) {
    var temp = document.createElement("div");
    temp.innerHTML = content;
    var headings = Array.prototype.slice.call(temp.querySelectorAll("h2[id]"));
    return headings.map(function (h) {
      return { id: h.getAttribute("id"), text: h.textContent };
    });
  }

  function sidebarDetailHTML(m, toc, completed) {
    var cat = window.GempaUI.category(m.category);
    var t = window.GempaUI.tone(cat.tone);
    var tocNav = toc.map(function (item, index) {
      return '<button type="button" data-toc="' + item.id + '" class="toc-link flex w-full items-start gap-2.5 rounded-r-lg border-l-2 border-transparent px-3 py-1.5 text-left text-[11.5px] font-medium leading-snug text-slate-500 transition hover:border-blue-300 hover:bg-slate-50 hover:text-blue-700">' +
        '<span class="mt-[1px] font-display text-[10px] font-bold text-slate-300">' + String(index + 1).padStart(2, "0") + "</span>" +
        "<span>" + item.text + "</span></button>";
    }).join("");

    return (
      '<div class="space-y-4">' +
        '<button type="button" data-back class="inline-flex items-center gap-2 text-[12px] font-bold text-slate-500 transition hover:text-blue-700">' +
          '<i data-lucide="arrow-left" class="h-4 w-4"></i>Kembali ke daftar materi' +
        "</button>" +

        '<div class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">' +
          '<p class="px-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-500">Daftar isi</p>' +
          '<nav class="mt-2.5 border-l border-slate-100">' + (tocNav || '<p class="px-3 text-xs text-slate-500">Tidak ada subjudul.</p>') + "</nav>" +
        "</div>" +

        '<div class="rounded-2xl border border-slate-200/80 bg-white p-4">' +
          '<p class="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-500">Detail modul</p>' +
          '<dl class="mt-3 space-y-2.5 text-[12px]">' +
            '<div class="flex items-center justify-between"><dt class="text-slate-500">Kategori</dt><dd class="font-bold ' + t.text + '">' + cat.label + "</dd></div>" +
            '<div class="flex items-center justify-between"><dt class="text-slate-500">Level</dt><dd class="font-bold text-slate-700">' + (m.level || "Dasar") + "</dd></div>" +
            '<div class="flex items-center justify-between"><dt class="text-slate-500">Durasi</dt><dd class="font-bold text-slate-700">' + (m.duration || 5) + " menit</dd></div>" +
            '<div class="flex items-center justify-between"><dt class="text-slate-500">Subjudul</dt><dd class="font-bold text-slate-700">' + toc.length + "</dd></div>" +
          "</dl>" +
        "</div>" +

        '<div class="rounded-2xl border ' + (completed ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white") + ' p-4">' +
          '<div class="flex items-center justify-between">' +
            '<p class="text-[10px] font-extrabold uppercase tracking-[0.14em] ' + (completed ? "text-emerald-700" : "text-slate-500") + '">Status belajar</p>' +
            '<i data-lucide="' + (completed ? "check-circle-2" : "circle-dashed") + '" class="h-4 w-4 ' + (completed ? "text-emerald-600" : "text-slate-300") + '"></i>' +
          "</div>" +
          '<p id="detail-progress-text" class="mt-2 text-[12.5px] font-bold ' + (completed ? "text-emerald-800" : "text-slate-700") + '">' + (completed ? "Sudah dipelajari" : "Belum ditandai selesai") + "</p>" +
          '<div class="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200/70"><div id="detail-progress-bar" class="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500" style="width:' + (completed ? 100 : 0) + '%"></div></div>' +
          '<p class="mt-2 text-[10.5px] leading-relaxed text-slate-500">Tandai modul ini setelah Anda memahami seluruh bagiannya.</p>' +
        "</div>" +
      "</div>"
    );
  }

  function completeButtonHTML(completed, compact, id) {
    var buttonId = id || "complete-btn";
    if (completed) {
      return '<button type="button" id="' + buttonId + '" data-complete-btn class="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100">' +
        '<i data-lucide="check-circle-2" class="h-4 w-4"></i>' + (compact ? "Selesai" : "Selesai dipelajari") + "</button>";
    }
    return '<button type="button" id="' + buttonId + '" data-complete-btn class="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-[#04122b] shadow-md shadow-amber-500/20 transition hover:-translate-y-0.5 hover:bg-amber-300">' +
      '<i data-lucide="circle-check-big" class="h-4 w-4"></i>' + (compact ? "Tandai selesai" : "Tandai selesai dipelajari") + "</button>";
  }

  function showDetail(m) {
    state.activeSlug = m.slug;
    if (listView) listView.classList.add("hidden");
    if (detailView) detailView.classList.remove("hidden");
    if (progressWrap) progressWrap.classList.remove("hidden");
    document.title = m.title + " — GempaEdu";

    var toc = buildTOC(m.content);
    state.toc = toc;
    var completed = window.GempaStore.isCompleted(m.slug);
    var all = materials();
    var index = all.findIndex(function (item) { return item.slug === m.slug; });
    var prev = index > 0 ? all[index - 1] : null;
    var next = index >= 0 && index < all.length - 1 ? all[index + 1] : null;
    var related = all.filter(function (item) {
      return item.slug !== m.slug && item.category === m.category;
    }).slice(0, 2);
    if (related.length < 2) {
      all.forEach(function (item) {
        if (related.length < 2 && item.slug !== m.slug && related.indexOf(item) === -1) related.push(item);
      });
    }

    detailView.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-3">' +
        '<button type="button" data-back class="inline-flex items-center gap-2 text-[12px] font-bold text-slate-500 transition hover:text-blue-700 lg:hidden">' +
          '<i data-lucide="arrow-left" class="h-4 w-4"></i>Semua materi</button>' +
        '<div class="ml-auto flex items-center gap-2">' +
          '<button type="button" id="share-btn" class="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-300 hover:text-blue-700" aria-label="Salin tautan"><i data-lucide="link" class="h-4 w-4"></i></button>' +
          '<button type="button" id="print-btn" class="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-300 hover:text-blue-700" aria-label="Cetak materi"><i data-lucide="printer" class="h-4 w-4"></i></button>' +
        "</div>" +
      "</div>" +

      '<article id="lesson-article" class="mt-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">' +
        '<header class="relative overflow-hidden border-b border-slate-100 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-6 sm:p-8">' +
          '<div class="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-blue-100/60 blur-2xl"></div>' +
          '<div class="relative">' +
            '<div class="flex flex-wrap items-center gap-2">' +
              window.GempaUI.categoryBadge(m.category) +
              '<span class="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-slate-500 ring-1 ring-slate-200"><i data-lucide="bar-chart-3" class="h-3.5 w-3.5"></i>' + (m.level || "Dasar") + "</span>" +
              '<span class="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-slate-500 ring-1 ring-slate-200"><i data-lucide="clock" class="h-3.5 w-3.5"></i>' + (m.duration || 5) + " menit</span>" +
            "</div>" +
            '<h1 class="mt-4 font-display text-2xl font-bold leading-tight tracking-tight text-navy-900 sm:text-3xl">' + window.GempaUI.escapeHtml(m.title) + "</h1>" +
            '<p class="mt-3 max-w-3xl text-[13.5px] leading-relaxed text-slate-500">' + window.GempaUI.escapeHtml(m.summary) + "</p>" +
            '<div class="mt-5 flex flex-wrap items-center gap-3">' +
              completeButtonHTML(completed, false, "complete-btn") +
              '<span class="flex items-center gap-1.5 text-[11px] text-slate-500"><i data-lucide="book-open" class="h-3.5 w-3.5"></i>' + toc.length + " subjudul · " + (m.duration || 5) + " menit baca</span>" +
            "</div>" +
          "</div>" +
        "</header>" +
        '<div id="lesson-content" class="lesson-prose p-6 sm:p-8 lg:p-10">' + m.content + "</div>" +
        '<footer class="flex flex-col gap-4 border-t border-slate-100 bg-slate-50/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">' +
          '<div><p class="font-display text-sm font-bold text-navy-900">Sudah memahami modul ini?</p><p class="mt-0.5 text-[11.5px] text-slate-500">Tandai selesai untuk mencatat progres belajarmu.</p></div>' +
          '<div id="complete-slot">' + completeButtonHTML(completed, true, "complete-btn-footer") + "</div>" +
        "</footer>" +
      "</article>" +

      '<div class="mt-5 grid gap-4 sm:grid-cols-2">' +
        (prev
          ? '<a href="#' + prev.slug + '" class="group rounded-xl border border-slate-200/80 bg-white p-4 transition hover:border-blue-300 hover:shadow-sm"><span class="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500"><i data-lucide="arrow-left" class="h-3.5 w-3.5"></i>Sebelumnya</span><p class="mt-1.5 line-clamp-2 text-[13px] font-bold text-navy-900 group-hover:text-blue-700">' + window.GempaUI.escapeHtml(prev.title) + "</p></a>"
          : '<div class="hidden sm:block"></div>') +
        (next
          ? '<a href="#' + next.slug + '" class="group rounded-xl border border-slate-200/80 bg-white p-4 text-right transition hover:border-blue-300 hover:shadow-sm"><span class="flex items-center justify-end gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Selanjutnya<i data-lucide="arrow-right" class="h-3.5 w-3.5"></i></span><p class="mt-1.5 line-clamp-2 text-[13px] font-bold text-navy-900 group-hover:text-blue-700">' + window.GempaUI.escapeHtml(next.title) + "</p></a>"
          : "") +
      "</div>" +

      '<div class="mt-10">' +
        '<div class="flex items-center justify-between"><h2 class="font-display text-lg font-bold text-navy-900">Materi terkait</h2><button type="button" data-back class="text-[11.5px] font-bold text-blue-700 hover:underline">Lihat semua</button></div>' +
        '<div id="related-grid" class="mt-4 grid gap-4 sm:grid-cols-2">' +
          related.map(function (item) { return window.GempaUI.materialCard(item, { cta: "Baca" }); }).join("") +
        "</div>" +
      "</div>";

    sidebarEl.innerHTML = sidebarDetailHTML(m, toc, completed);
    setIcons();
    revealNodes(detailView);
    bindDetail(m, toc);

    // Bring the lesson into view instead of scrolling back to the page hero.
    var detailTop = detailView.getBoundingClientRect().top + window.scrollY - 120;
    window.scrollTo({ top: Math.max(detailTop, 0), behavior: "auto" });
    updateReadingProgress();
  }

  function bindDetail(m, toc) {
    detailView.querySelectorAll("[data-back]").forEach(function (btn) {
      btn.addEventListener("click", goBackToList);
    });

    bindComplete(m);

    var shareBtn = document.getElementById("share-btn");
    if (shareBtn) {
      shareBtn.addEventListener("click", function () {
        var url = location.origin && location.origin !== "null"
          ? location.origin + location.pathname + "#" + m.slug
          : location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            window.showToast("Tautan materi disalin.", "success");
          }).catch(function () {
            window.showToast("Tautan: " + url, "info");
          });
        } else {
          window.showToast("Tautan: " + url, "info");
        }
      });
    }

    var printBtn = document.getElementById("print-btn");
    if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

    sidebarEl.querySelectorAll("[data-toc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = document.getElementById(btn.getAttribute("data-toc"));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    updateReadingProgress(toc);
  }

  function bindComplete(m) {
    var completeBtn = document.getElementById("complete-btn");
    if (completeBtn) completeBtn.addEventListener("click", function () { toggleComplete(m); });
    var footerComplete = document.getElementById("complete-btn-footer");
    if (footerComplete) footerComplete.addEventListener("click", function () { toggleComplete(m); });
  }

  function bindToc() {
    sidebarEl.querySelectorAll("[data-toc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = document.getElementById(btn.getAttribute("data-toc"));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function toggleComplete(m) {
    var completed = window.GempaStore.toggleCompleted(m.slug);
    var headerBtn = document.getElementById("complete-btn");
    if (headerBtn) headerBtn.outerHTML = completeButtonHTML(completed, false, "complete-btn");

    var footerSlot = document.getElementById("complete-slot");
    if (footerSlot) footerSlot.innerHTML = completeButtonHTML(completed, true, "complete-btn-footer");

    bindComplete(m);
    sidebarEl.innerHTML = sidebarDetailHTML(m, state.toc || [], completed);
    bindToc();
    setIcons();

    window.showToast(completed ? "Materi ditandai selesai. Progres diperbarui!" : "Tanda selesai dilepas.", completed ? "success" : "info");
  }

  function updateReadingProgress(toc) {
    if (!progressBar) return;
    var article = document.getElementById("lesson-article");
    if (!article) return;

    var rect = article.getBoundingClientRect();
    var total = article.offsetHeight - window.innerHeight * 0.55;
    var scrolled = Math.min(Math.max(-rect.top + 140, 0), Math.max(total, 1));
    var pct = Math.min(100, Math.round((scrolled / Math.max(total, 1)) * 100));
    progressBar.style.width = pct + "%";

    if (toc && toc.length) {
      var headings = toc.map(function (item) { return document.getElementById(item.id); }).filter(Boolean);
      var current = null;
      headings.forEach(function (h) {
        if (h.getBoundingClientRect().top <= 180) current = h.id;
      });
      sidebarEl.querySelectorAll("[data-toc]").forEach(function (btn) {
        var active = btn.getAttribute("data-toc") === current;
        btn.classList.toggle("border-blue-500", active);
        btn.classList.toggle("bg-blue-50/70", active);
        btn.classList.toggle("text-blue-700", active);
        btn.classList.toggle("border-transparent", !active);
        btn.classList.toggle("text-slate-500", !active);
      });
    }
  }

  /* ---------------- Routing ---------------- */
  function route() {
    var hash = "";
    try { hash = decodeURIComponent(location.hash.replace(/^#/, "")); } catch (err) { hash = ""; }
    if (!hash) {
      showList();
      return;
    }
    var match = materials().find(function (m) { return m.slug === hash; });
    if (match) {
      showDetail(match);
    } else {
      showList();
      window.showToast("Materi tidak ditemukan. Menampilkan semua materi.", "error");
    }
  }

  function init() {
    listView = document.getElementById("materi-list");
    detailView = document.getElementById("materi-detail");
    gridEl = document.getElementById("materi-grid");
    emptyEl = document.getElementById("materi-empty");
    countEl = document.getElementById("materi-count");
    searchEl = document.getElementById("materi-search");
    sidebarEl = document.getElementById("materi-sidebar");
    progressWrap = document.getElementById("reading-progress");
    progressBar = document.getElementById("reading-progress-bar");

    // Delegated so the sidebar back button keeps working after re-renders.
    if (sidebarEl) {
      sidebarEl.addEventListener("click", function (event) {
        if (event.target && event.target.closest && event.target.closest("[data-back]")) {
          goBackToList();
        }
      });
    }

    if (searchEl) {
      searchEl.addEventListener("input", function () {
        state.query = searchEl.value;
        if (state.activeSlug) {
          clearHash();
          showList();
        } else {
          renderList();
          renderSidebarList();
        }
      });
    }

    document.querySelectorAll("[data-quick-category]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.category = btn.getAttribute("data-quick-category");
        clearHash();
        showList();
        var grid = document.getElementById("materi-grid");
        if (grid) grid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    window.addEventListener("hashchange", route);
    window.addEventListener("scroll", function () {
      if (state.activeSlug) updateReadingProgress(state.toc || []);
    }, { passive: true });

    // Render ulang saat data segar datang dari PostgreSQL (Supabase).
    document.addEventListener("gempa:sync", function (event) {
      var section = event.detail && event.detail.section;
      if (section === "materials" || section === "progress") route();
    });

    route();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
