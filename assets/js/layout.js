/* =========================================================
   GempaEdu — Layout bersama: navigasi, footer, interaksi umum
   ========================================================= */
(function () {
  "use strict";

  var LINKS = [
    { page: "home", label: "Beranda", href: "index.html", icon: "home" },
    { page: "materi", label: "Materi", href: "materi.html", icon: "book-open" },
    { page: "jelajah", label: "Jelajah Gempa", href: "jelajah.html", icon: "map" },
    { page: "simulasi", label: "Simulasi 3D", href: "simulasi.html", icon: "box" },
    { page: "publikasi", label: "Tontonan", href: "index.html#publikasi", icon: "clapperboard" },
    { page: "kontak", label: "Kontak", href: "index.html#kontak", icon: "mail" }
  ];

  function currentNavPage() {
    var page = document.body.getAttribute("data-page") || "";
    if (page === "home") {
      var hash = window.location.hash;
      if (hash === "#publikasi") return "publikasi";
      if (hash === "#kontak") return "kontak";
    }
    return page;
  }

  function syncActiveNav(page) {
    document.querySelectorAll(".site-nav [data-nav]").forEach(function (link) {
      var active = link.getAttribute("data-nav") === page;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function navItems() {
    var activePage = currentNavPage();
    return LINKS.map(function (item) {
      var active = activePage === item.page;
      return (
        '<a href="' + item.href + '" data-nav="' + item.page + '" class="nav-link ' + (active ? "is-active" : "") + '"' + (active ? ' aria-current="page"' : "") + ">" +
          '<i data-lucide="' + item.icon + '" class="nav-link-icon h-4 w-4"></i>' +
          "<span>" + item.label + "</span>" +
        "</a>"
      );
    }).join("");
  }

  function mobileItems() {
    var activePage = currentNavPage();
    return LINKS.map(function (item) {
      var active = activePage === item.page;
      return (
        '<a href="' + item.href + '" data-nav="' + item.page + '" class="mobile-nav-link flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold ' + (active ? "is-active" : "") + '"' + (active ? ' aria-current="page"' : "") + ">" +
          '<span class="flex items-center gap-3">' +
            '<span class="mobile-nav-icon flex h-8 w-8 items-center justify-center rounded-xl"><i data-lucide="' + item.icon + '" class="h-4 w-4"></i></span>' +
            item.label +
          "</span>" +
          '<i data-lucide="chevron-right" class="h-4 w-4 opacity-40"></i>' +
        "</a>"
      );
    }).join("");
  }

  /* Pita songket: foto asli 360x97 ditampilkan utuh (tinggi 48px, lebar ikut rasio).
     Jumlah tile dihitung agar dua "set" selalu lebih lebar dari layar (tanpa celah). */
  var BATIK_SRC = "assets/img/batik-sumsel.png";
  var BATIK_TILE_W = 178.2;
  var BATIK_SPEED = 46; // px per detik, pelan dan nyaman

  function batikPerSet() {
    var viewport = Math.max(
      window.innerWidth || 0,
      (window.screen && window.screen.width) || 0,
      1920
    );
    return Math.max(8, Math.ceil(viewport / BATIK_TILE_W) + 2);
  }

  function batikTiles() {
    var perSet = batikPerSet();
    var html = "";
    var i;
    for (i = 0; i < perSet * 2; i++) {
      html += '<img src="' + BATIK_SRC + '" class="batik-tile" alt="" decoding="async" />';
    }
    return html;
  }

  function batikDuration() {
    var seconds = Math.max(28, Math.round((batikPerSet() * BATIK_TILE_W) / BATIK_SPEED));
    return seconds + "s";
  }

  function headerTemplate() {
    return (
      '<a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-blue-800">Lewati ke konten</a>' +
      '<div class="site-topbar border-b">' +
        '<div class="mx-auto flex h-9 max-w-7xl items-center justify-between gap-3 px-4 text-[11px] sm:px-6 lg:px-8">' +
          '<p class="flex min-w-0 items-center gap-2"><span class="inline-block h-1.5 w-1.5 flex-none rounded-full bg-amber-400 blink-dot"></span><span class="truncate">Media edukasi mitigasi gempa bumi · Fisika Kebencanaan</span></p>' +
          '<div class="flex flex-none items-center gap-1.5">' +
            '<div class="relative" id="theme-root">' +
              '<button type="button" id="theme-toggle" aria-haspopup="true" aria-expanded="false" class="site-topbar-btn flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold transition"><i data-lucide="palette" class="h-3.5 w-3.5"></i><span class="hidden sm:inline">Tema</span><i data-lucide="chevron-down" class="h-3 w-3"></i></button>' +
              '<div id="theme-menu" class="hidden absolute right-0 top-full mt-1.5 w-48 rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-xl z-[70]">' +
                '<p class="px-2.5 py-1.5 text-[9.5px] font-extrabold uppercase tracking-wider text-slate-500">Pilih tema</p>' +
                '<button type="button" data-theme-opt="emerald" class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] font-semibold text-slate-700 transition hover:bg-emerald-50"><i data-lucide="leaf" class="h-4 w-4 text-emerald-600"></i>Emerald Green<i data-lucide="check" class="theme-check ml-auto h-3.5 w-3.5 text-emerald-600 opacity-0"></i></button>' +
                '<button type="button" data-theme-opt="sage" class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] font-semibold text-slate-700 transition hover:bg-emerald-50"><i data-lucide="sprout" class="h-4 w-4 text-blue-700"></i>Sage Green<i data-lucide="check" class="theme-check ml-auto h-3.5 w-3.5 text-emerald-600 opacity-0"></i></button>' +
                '<button type="button" data-theme-opt="deep" class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] font-semibold text-slate-700 transition hover:bg-emerald-50"><i data-lucide="trees" class="h-4 w-4 text-blue-700"></i>Deep Green<i data-lucide="check" class="theme-check ml-auto h-3.5 w-3.5 text-emerald-600 opacity-0"></i></button>' +
              "</div>" +
            "</div>" +
            '<a href="simulasi.html" class="hidden items-center gap-1.5 transition sm:flex"><i data-lucide="play-circle" class="h-3.5 w-3.5"></i>Kelas Virtual</a>' +
            '<a href="login.html" class="flex items-center gap-1.5 transition"><i data-lucide="lock" class="h-3.5 w-3.5"></i>Admin</a>' +
          "</div>" +
        "</div>" +
      "</div>" +
      /* Pita songket Sumatera Selatan — tipis, berjalan, di paling atas halaman */
      '<div class="batik-topbar" aria-hidden="true">' +
        '<div class="batik-track batik-track-sm" style="animation-duration:' + batikDuration() + '">' +
          batikTiles() +
        "</div>" +
      "</div>" +
      '<nav class="site-nav" aria-label="Navigasi utama">' +
        '<div class="nav-shell mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-2.5 sm:px-4">' +
          '<a href="index.html" class="nav-brand group flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2">' +
            '<img src="assets/img/logo.svg" alt="Logo GempaEdu" class="h-10 w-10 rounded-xl shadow-lg shadow-blue-900/20 transition group-hover:scale-105" />' +
            '<span class="leading-tight">' +
              '<span class="block font-display text-[15px] font-bold tracking-tight text-navy-900">Ilham Wijaya S.</span>' +
              '<span class="block text-[9.5px] font-bold uppercase tracking-[0.16em] text-blue-700">Fisika Kebencanaan</span>' +
            "</span>" +
          "</a>" +
          '<div class="nav-links hidden items-center gap-0.5 lg:flex">' + navItems() + "</div>" +
          '<div class="flex items-center gap-1.5 sm:gap-2">' +
            '<a href="simulasi.html" class="nav-cta hidden items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold text-white sm:inline-flex">' +
              '<i data-lucide="play" class="h-3.5 w-3.5 fill-current"></i>Mulai Simulasi' +
            "</a>" +
            '<button type="button" id="menu-toggle" aria-label="Buka menu" aria-expanded="false" aria-controls="mobile-menu" class="nav-burger inline-flex h-10 w-10 items-center justify-center rounded-full lg:hidden">' +
              '<i data-lucide="menu" class="h-5 w-5"></i>' +
            "</button>" +
          "</div>" +
        "</div>" +
        '<div id="mobile-menu" class="mobile-menu nav-mobile mx-auto hidden max-w-7xl lg:hidden">' +
          '<div class="space-y-1">' + mobileItems() + "</div>" +
          '<a href="simulasi.html" class="nav-cta mt-3 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white">' +
            '<i data-lucide="play" class="h-4 w-4 fill-current"></i>Mulai Simulasi 3D' +
          "</a>" +
        "</div>" +
      "</nav>"
    );
  }

  function footerTemplate() {
    var year = new Date().getFullYear();
    return (
      '<footer class="relative overflow-hidden border-t border-emerald-100 bg-gradient-to-b from-[#f3fcf7] to-white text-slate-600">' +
        '<div class="pointer-events-none absolute inset-0 hero-grid opacity-40"></div>' +
        '<div class="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">' +
          '<div class="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">' +
            '<div>' +
              '<a href="index.html" class="flex items-center gap-3">' +
                '<img src="assets/img/logo.svg" alt="Logo GempaEdu" class="h-11 w-11 rounded-xl" />' +
                '<span class="leading-tight"><span class="block font-display text-base font-bold text-navy-900">Ilham Wijaya S.</span><span class="block text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-600">Fisika Kebencanaan</span></span>' +
              "</a>" +
              '<p class="mt-5 max-w-sm text-sm leading-relaxed text-slate-600">Media edukasi interaktif tentang fisika gempa bumi dan mitigasi bencana untuk mahasiswa, sekolah, dan masyarakat umum.</p>' +
            "</div>" +
            '<div>' +
              '<h3 class="font-display text-sm font-bold text-navy-900">Navigasi</h3>' +
              '<ul class="mt-4 space-y-2.5 text-sm">' +
                '<li><a href="index.html" class="text-slate-600 transition hover:text-emerald-700">Beranda</a></li>' +
                '<li><a href="index.html#tentang" class="text-slate-600 transition hover:text-emerald-700">Tentang</a></li>' +
                '<li><a href="materi.html" class="text-slate-600 transition hover:text-emerald-700">Materi Edukasi</a></li>' +
                '<li><a href="simulasi.html" class="text-slate-600 transition hover:text-emerald-700">Simulasi 3D</a></li>' +
                '<li><a href="login.html" class="text-slate-600 transition hover:text-emerald-700">Admin CMS</a></li>' +
              "</ul>" +
            "</div>" +
            '<div>' +
              '<h3 class="font-display text-sm font-bold text-navy-900">Materi</h3>' +
              '<ul class="mt-4 space-y-2.5 text-sm">' +
                '<li><a href="materi.html#mengenal-gempa-bumi" class="text-slate-600 transition hover:text-emerald-700">Dasar Gempa</a></li>' +
                '<li><a href="materi.html#gelombang-seismik" class="text-slate-600 transition hover:text-emerald-700">Gelombang Seismik</a></li>' +
                '<li><a href="materi.html#penyebab-gempa-bumi" class="text-slate-600 transition hover:text-emerald-700">Penyebab Gempa</a></li>' +
                '<li><a href="materi.html#drop-cover-hold-on" class="text-slate-600 transition hover:text-emerald-700">Drop, Cover, Hold On</a></li>' +
                '<li><a href="materi.html#mitigasi-pra-bencana" class="text-slate-600 transition hover:text-emerald-700">Pra-Bencana</a></li>' +
              "</ul>" +
            "</div>" +
            '<div>' +
              '<h3 class="font-display text-sm font-bold text-navy-900">Kontak</h3>' +
              '<ul class="mt-4 space-y-3 text-sm text-slate-600">' +
                '<li class="flex gap-2.5"><i data-lucide="mail" class="mt-0.5 h-4 w-4 flex-none text-teal-600"></i><a href="mailto:ilhmwjy13@gmail.com" class="hover:text-emerald-700">ilhmwjy13@gmail.com</a></li>' +
                '<li class="flex gap-2.5"><i data-lucide="map-pin" class="mt-0.5 h-4 w-4 flex-none text-teal-600"></i><span>Universitas Nurul Huda<br>OKU Timur, Sumatra Selatan, Indonesia</span></li>' +
                '<li class="flex gap-2.5"><i data-lucide="clock" class="mt-0.5 h-4 w-4 flex-none text-teal-600"></i><span>NIM 2484203003 · Pendidikan Fisika</span></li>' +
              "</ul>" +
              '<div class="mt-5 rounded-xl border border-amber-300/60 bg-amber-100/70 p-3 text-[11px] leading-relaxed text-amber-800">' +
                '<strong class="font-bold text-amber-700">Darurat gempa?</strong> Ikuti prosedur resmi setempat dan hubungi 112. Situs ini adalah media edukasi.' +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="mt-14 flex flex-col gap-3 border-t border-emerald-100 pt-6 text-[11.5px] text-slate-600 sm:flex-row sm:items-center sm:justify-between">' +
            '<p>© ' + year + ' Ilham Wijaya Sugiono · GempaEdu. Dibuat untuk edukasi mitigasi gempa bumi.</p>' +
            '<p class="flex items-center gap-2"><span class="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500"></span>Prototipe frontend — data demo tersimpan di perangkat Anda</p>' +
          "</div>" +
        "</div>" +
      "</footer>"
    );
  }

  function initNav() {
    syncActiveNav(currentNavPage());
    var toggle = document.getElementById("menu-toggle");
    var menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("hidden") === false;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
      toggle.innerHTML = '<i data-lucide="' + (open ? "x" : "menu") + '" class="h-5 w-5"></i>';
      if (window.lucide) window.lucide.createIcons();
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menu.classList.add("hidden");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Buka menu");
        toggle.innerHTML = '<i data-lucide="menu" class="h-5 w-5"></i>';
        if (window.lucide) window.lucide.createIcons();
      });
    });

    window.addEventListener("hashchange", function () {
      syncActiveNav(currentNavPage());
    });
  }

  function initScrolledNav() {
    var nav = document.querySelector(".site-nav");
    if (!nav) return;
    function onScroll() {
      if (window.scrollY > 12) nav.classList.add("scrolled");
      else nav.classList.remove("scrolled");
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initReveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (node) { node.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    nodes.forEach(function (node) { observer.observe(node); });
  }

  var CONTACT_EMAIL = "ilhmwjy13@gmail.com";
  var FORMSUBMIT_URL = "https://formsubmit.co/ajax/" + CONTACT_EMAIL;

  function sendContactEmail(payload) {
    var controller = new AbortController();
    var timeoutId = window.setTimeout(function () { controller.abort(); }, 15000);
    return fetch(FORMSUBMIT_URL, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        nama: payload.name,
        _replyto: payload.email,
        email: payload.email,
        topik: payload.subject,
        pesan: payload.message,
        _subject: "GempaEdu — Pesan baru dari " + payload.name,
        _template: "table",
        _captcha: "false"
      })
    }).then(function (res) {
      window.clearTimeout(timeoutId);
      return res.json().then(function (data) {
        return { ok: res.ok && String(data.success) === "true", info: data.message || "" };
      });
    }).catch(function (err) {
      window.clearTimeout(timeoutId);
      var info = err && err.name === "AbortError" ? "waktu tunggu habis (layanan terblokir di jaringan ini)" : ((err && err.message) || "jaringan bermasalah");
      return { ok: false, info: info };
    });
  }

  function initContactForm() {
    document.querySelectorAll("[data-contact-form]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var name = form.querySelector('[name="name"]');
        var email = form.querySelector('[name="email"]');
        var message = form.querySelector('[name="message"]');
        if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
          showToast("Lengkapi nama, email, dan pesan terlebih dahulu.", "error");
          return;
        }

        var payload = {
          name: name.value.trim(),
          email: email.value.trim(),
          subject: (form.querySelector('[name="subject"]') || {}).value || "",
          message: message.value.trim()
        };

        var submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<i data-lucide="loader-circle" class="h-4 w-4 animate-spin"></i>Mengirim…';
          if (window.lucide) window.lucide.createIcons();
        }

        // 1) Kirim ke email pemilik situs via FormSubmit
        sendContactEmail(payload).then(function (result) {
          // 2) Simpan juga di Supabase bila aktif (opsional)
          if (window.GempaSupabase && window.GempaSupabase.active && window.GempaSupabase.sendContact) {
            window.GempaSupabase.sendContact(payload);
          }
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i data-lucide="send" class="h-4 w-4"></i>Kirim pesan';
            if (window.lucide) window.lucide.createIcons();
          }
          if (result.ok) {
            showToast("Terima kasih, " + payload.name.split(" ")[0] + "! Pesan sudah terkirim ke email " + CONTACT_EMAIL + ".", "success");
            form.reset();
          } else {
            showToast("Pesan gagal terkirim (" + result.info + "). Coba lagi atau kirim langsung ke " + CONTACT_EMAIL + ".", "error");
          }
        });
      });
    });
  }

  function showToast(message, type) {
    var container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "fixed bottom-5 right-5 z-[100] flex w-[min(92vw,380px)] flex-col gap-2";
      container.setAttribute("role", "status");
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    var tone = type === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : type === "info"
        ? "border-blue-200 bg-blue-50 text-blue-900"
        : "border-emerald-200 bg-emerald-50 text-emerald-800";
    var icon = type === "error" ? "alert-circle" : type === "info" ? "info" : "check-circle-2";

    var toast = document.createElement("div");
    toast.className = "toast flex items-start gap-3 rounded-xl border p-3.5 text-sm shadow-xl shadow-slate-900/10 " + tone;
    toast.innerHTML = '<i data-lucide="' + icon + '" class="mt-0.5 h-5 w-5 flex-none"></i><p class="leading-snug">' + message + "</p>";
    container.appendChild(toast);
    if (window.lucide) window.lucide.createIcons();

    window.setTimeout(function () {
      toast.style.transition = "opacity .35s ease, transform .35s ease";
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      window.setTimeout(function () { toast.remove(); }, 380);
    }, 4200);
  }

  function initAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        var id = link.getAttribute("href");
        if (!id || id === "#") return;
        var target = document.querySelector(id);
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", id);
        if (document.body.getAttribute("data-page") === "home") {
          syncActiveNav(id === "#publikasi" ? "publikasi" : id === "#kontak" ? "kontak" : "home");
        }
      });
    });
  }

  function init() {
    var header = document.getElementById("site-header");
    if (header) header.innerHTML = headerTemplate();
    var footer = document.getElementById("site-footer");
    if (footer) footer.innerHTML = footerTemplate();

    initNav();
    initScrolledNav();
    initReveal();
    initContactForm();
    initAnchors();
    initPremium();

    if (window.lucide) window.lucide.createIcons();
  }

  /* ---- Interaksi premium: back-to-top, spotlight, tilt, magnetic ---- */
  function initPremium() {
    // Tombol melayang kembali ke atas (semua halaman)
    var topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "back-to-top";
    topBtn.setAttribute("aria-label", "Kembali ke atas");
    topBtn.innerHTML = '<i data-lucide="arrow-up" class="h-4 w-4"></i>';
    document.body.appendChild(topBtn);

    function onTopScroll() {
      if (window.scrollY > 600) topBtn.classList.add("is-shown");
      else topBtn.classList.remove("is-shown");
    }
    onTopScroll();
    window.addEventListener("scroll", onTopScroll, { passive: true });
    topBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Efek interaktif hanya untuk pointer presisi (mouse/laptop); sentuh lewati
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) {
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    // Spotlight glow mengikuti kursor (delegasi agar kartu dinamis ikut)
    document.addEventListener("pointermove", function (e) {
      var card = e.target && e.target.closest ? e.target.closest(".glow-card") : null;
      if (!card) return;
      var rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", (((e.clientX - rect.left) / rect.width) * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (((e.clientY - rect.top) / rect.height) * 100).toFixed(1) + "%");
    }, { passive: true });

    // 3D tilt halus
    document.addEventListener("pointermove", function (e) {
      var card = e.target && e.target.closest ? e.target.closest(".tilt-card") : null;
      if (!card) return;
      var rect = card.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = "perspective(900px) rotateX(" + (-py * 5).toFixed(2) + "deg) rotateY(" + (px * 6).toFixed(2) + "deg) translateY(-2px)";
    }, { passive: true });
    document.addEventListener("pointerout", function (e) {
      var card = e.target && e.target.closest ? e.target.closest(".tilt-card") : null;
      if (!card) return;
      if (e.relatedTarget && card.contains(e.relatedTarget)) return;
      card.style.transform = "";
    });

    // Magnetic button
    document.addEventListener("pointermove", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest(".magnetic-btn") : null;
      if (!btn) return;
      var rect = btn.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;
      btn.style.transform = "translate(" + (px * 8).toFixed(1) + "px, " + (py * 6).toFixed(1) + "px)";
    }, { passive: true });
    document.addEventListener("pointerout", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest(".magnetic-btn") : null;
      if (!btn) return;
      if (e.relatedTarget && btn.contains(e.relatedTarget)) return;
      btn.style.transform = "";
    });

    if (window.lucide) window.lucide.createIcons();
  }

  window.showToast = showToast;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
