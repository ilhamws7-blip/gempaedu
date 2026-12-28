/* =========================================================
   GempaEdu — Helper UI bersama
   ========================================================= */
(function () {
  "use strict";

  var TONES = {
    blue: {
      icon: "bg-blue-50 text-blue-700 ring-1 ring-blue-100",
      badge: "bg-blue-50 text-blue-700",
      bar: "from-blue-600 to-sky-400",
      text: "text-blue-700",
      soft: "bg-blue-50"
    },
    sky: {
      icon: "bg-sky-50 text-sky-700 ring-1 ring-sky-100",
      badge: "bg-sky-50 text-sky-700",
      bar: "from-sky-500 to-cyan-400",
      text: "text-sky-700",
      soft: "bg-sky-50"
    },
    rose: {
      icon: "bg-rose-50 text-rose-700 ring-1 ring-rose-100",
      badge: "bg-rose-50 text-rose-700",
      bar: "from-rose-500 to-orange-400",
      text: "text-rose-700",
      soft: "bg-rose-50"
    },
    violet: {
      icon: "bg-violet-50 text-violet-700 ring-1 ring-violet-100",
      badge: "bg-violet-50 text-violet-700",
      bar: "from-violet-600 to-fuchsia-400",
      text: "text-violet-700",
      soft: "bg-violet-50"
    },
    emerald: {
      icon: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
      badge: "bg-emerald-50 text-emerald-700",
      bar: "from-emerald-600 to-teal-400",
      text: "text-emerald-700",
      soft: "bg-emerald-50"
    },
    amber: {
      icon: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
      badge: "bg-amber-50 text-amber-700",
      bar: "from-amber-500 to-orange-400",
      text: "text-amber-700",
      soft: "bg-amber-50"
    }
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function tone(name) {
    return TONES[name] || TONES.blue;
  }

  function category(id) {
    var cats = (window.GEMPA_DATA && window.GEMPA_DATA.categories) || [];
    return cats.find(function (item) { return item.id === id; }) || cats[0] || { id: id, label: id, tone: "blue", icon: "book-open" };
  }

  function categoryBadge(id) {
    var cat = category(id);
    var t = tone(cat.tone);
    return '<span class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ' + t.badge + '">' +
      '<i data-lucide="' + cat.icon + '" class="h-3.5 w-3.5"></i>' + escapeHtml(cat.label) + "</span>";
  }

  function materialCard(m, options) {
    var opts = options || {};
    var cat = category(m.category);
    var t = tone(cat.tone);
    var done = window.GempaStore && window.GempaStore.isCompleted(m.slug);
    var badge = done
      ? '<span class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-bold text-emerald-700"><i data-lucide="check" class="h-3 w-3"></i>Selesai</span>'
      : '<span class="rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-bold text-slate-600">' + (m.level || "Dasar") + "</span>";

    return (
      '<article class="reveal group h-full">' +
        '<a href="materi.html#' + encodeURIComponent(m.slug) + '" class="card-lift glow-card tilt-card flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-200/50">' +
          '<div class="flex items-start justify-between gap-3">' +
            '<div class="flex h-12 w-12 items-center justify-center rounded-xl ' + t.icon + '">' +
              '<i data-lucide="' + (m.icon || cat.icon) + '" class="h-6 w-6"></i>' +
            "</div>" +
            badge +
          "</div>" +
          '<div class="mt-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider ' + t.text + '">' +
            '<span class="h-1.5 w-1.5 rounded-full bg-current"></span>' + escapeHtml(cat.label) +
          "</div>" +
          '<h3 class="mt-2 font-display text-lg font-bold leading-snug text-navy-900 transition group-hover:text-blue-700">' + escapeHtml(m.title) + "</h3>" +
          '<p class="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-500">' + escapeHtml(m.summary) + "</p>" +
          '<div class="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">' +
            '<span class="flex items-center gap-1.5"><i data-lucide="clock" class="h-3.5 w-3.5"></i>' + (m.duration || 5) + " menit</span>" +
            '<span class="flex items-center gap-1.5 font-bold text-blue-700">' + (opts.cta || "Baca materi") + '<i data-lucide="arrow-right" class="h-3.5 w-3.5 transition group-hover:translate-x-1"></i></span>' +
          "</div>" +
        "</a>" +
      "</article>"
    );
  }

  function initials(name) {
    var parts = String(name || "").trim().split(/\s+/);
    return parts.slice(0, 2).map(function (part) { return part.charAt(0); }).join("").toUpperCase() || "IW";
  }

  /* Pilih warna teks (terang/gelap) yang kontras terhadap warna latar bebas (hex). */
  function readableText(background) {
    var h = String(background || "").replace("#", "");
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    if (h.length !== 6 || /[^0-9a-f]/i.test(h)) return "#ffffff";
    function lin(c) { return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    var r = lin(parseInt(h.slice(0, 2), 16) / 255);
    var g = lin(parseInt(h.slice(2, 4), 16) / 255);
    var b = lin(parseInt(h.slice(4, 6), 16) / 255);
    var L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    var vsWhite = 1.05 / (L + 0.05);
    var vsDark = (L + 0.05) / (0.026 + 0.05);
    return vsWhite >= vsDark ? "#ffffff" : "#07130e";
  }

  window.GempaUI = {
    tones: TONES,
    tone: tone,
    category: category,
    categoryBadge: categoryBadge,
    materialCard: materialCard,
    escapeHtml: escapeHtml,
    initials: initials,
    readableText: readableText
  };
})();
