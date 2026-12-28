/* =========================================================
   GempaEdu — Dashboard admin (CMS demo)
   ========================================================= */
(function () {
  "use strict";

  var store = window.GempaStore;
  var data = window.GEMPA_DATA;
  var ui = window.GempaUI;

  var PANELS = {
    ringkasan: { title: "Ringkasan", subtitle: "Pantau dan kelola konten edukasi" },
    materi: { title: "Materi", subtitle: "Kelola modul fisika & mitigasi" },
    skenario: { title: "Skenario Dialog", subtitle: "Atur naskah simulasi kelas 3D" },
    pengaturan: { title: "Pengaturan", subtitle: "Sesi, data demo, dan integrasi backend" }
  };

  var state = {
    panel: "ringkasan",
    materialQuery: "",
    materialCategory: "all",
    session: null
  };

  var ACTIONS = {
    EXPLAIN: { label: "Penjelasan", cls: "bg-slate-100 text-slate-600", icon: "message-square" },
    SHAKE: { label: "Guncangan", cls: "bg-red-50 text-red-600", icon: "activity" },
    DROP_COVER: { label: "Berlindung", cls: "bg-amber-50 text-amber-700", icon: "shield" },
    STOP_SHAKE: { label: "Reda", cls: "bg-emerald-50 text-emerald-700", icon: "waves" },
    CHOICE: { label: "Pilihan", cls: "bg-violet-50 text-violet-700", icon: "git-branch" },
    EVACUATE: { label: "Evakuasi", cls: "bg-sky-50 text-sky-700", icon: "door-open" },
    ASSEMBLY: { label: "Titik kumpul", cls: "bg-emerald-50 text-emerald-700", icon: "map-pin" },
    END: { label: "Selesai", cls: "bg-navy-900 text-white", icon: "flag" }
  };

  function esc(value) {
    return ui.escapeHtml(value);
  }

  function setIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

  function formatDate(iso, short) {
    if (!iso) return "Data awal";
    var date = new Date(iso);
    if (isNaN(date.getTime())) return "Data awal";
    return new Intl.DateTimeFormat("id-ID", short
      ? { day: "2-digit", month: "short" }
      : { day: "2-digit", month: "short", year: "numeric" }
    ).format(date);
  }

  function categoryBadge(id) {
    var cat = ui.category(id);
    var tone = ui.tone(cat.tone);
    return '<span class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold ' + tone.badge + '"><i data-lucide="' + cat.icon + '" class="h-3 w-3"></i>' + esc(cat.label) + "</span>";
  }

  function avatar(name, color) {
    return '<span class="flex h-7 w-7 flex-none items-center justify-center rounded-full text-[9.5px] font-extrabold text-white" style="background:' + color + ";color:" + ui.readableText(color) + '">' + ui.initials(name) + "</span>";
  }

  function truncate(text, max) {
    var value = String(text || "").replace(/\s+/g, " ").trim();
    if (value.length <= max) return value;
    return value.slice(0, max - 1) + "…";
  }

  /* ---------------- modal ---------------- */
  function closeModal() {
    var root = document.getElementById("modal-root");
    if (root) root.innerHTML = "";
    document.body.style.overflow = "";
  }

  function openModal(html, options) {
    var root = document.getElementById("modal-root");
    var opts = options || {};
    root.innerHTML =
      '<div id="modal-backdrop" class="modal-backdrop fixed inset-0 z-[90] overflow-y-auto p-4 sm:p-6">' +
        '<div class="modal-card mx-auto my-6 w-full ' + (opts.wide ? "max-w-3xl" : "max-w-2xl") + ' overflow-hidden rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal="true" aria-label="' + esc(opts.title || "Dialog") + '">' +
          html +
        "</div>" +
      "</div>";
    document.body.style.overflow = "hidden";
    setIcons();

    var backdrop = document.getElementById("modal-backdrop");
    backdrop.addEventListener("mousedown", function (event) {
      if (event.target === backdrop) closeModal();
    });
    root.querySelectorAll("[data-modal-close]").forEach(function (btn) {
      btn.addEventListener("click", closeModal);
    });

    var first = root.querySelector("input:not([type=hidden]), textarea, select");
    if (first) window.setTimeout(function () { first.focus(); }, 80);
  }

  function openConfirm(title, message, onConfirm, options) {
    var opts = options || {};
    openModal(
      '<div class="p-6">' +
        '<div class="flex items-start gap-4">' +
          '<span class="flex h-11 w-11 flex-none items-center justify-center rounded-xl ' + (opts.danger === false ? "bg-blue-50 text-blue-700" : "bg-red-50 text-red-600") + '"><i data-lucide="' + (opts.danger === false ? "info" : "triangle-alert") + '" class="h-5 w-5"></i></span>' +
          "<div><h3 class=\"font-display text-lg font-bold text-navy-900\">" + esc(title) + "</h3><p class=\"mt-1.5 text-[12.5px] leading-relaxed text-slate-500\">" + message + "</p></div>" +
        "</div>" +
        '<div class="mt-6 flex justify-end gap-2">' +
          '<button type="button" data-modal-close class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11.5px] font-bold text-slate-600 hover:bg-slate-50">Batal</button>' +
          '<button type="button" id="confirm-action" class="rounded-xl px-4 py-2.5 text-[11.5px] font-bold text-white shadow-lg ' + (opts.danger === false ? "bg-blue-700 shadow-blue-900/20 hover:bg-blue-600" : "bg-red-600 shadow-red-900/20 hover:bg-red-500") + '">' + (opts.confirmText || "Hapus") + "</button>" +
        "</div>" +
      "</div>"
    );
    document.getElementById("confirm-action").addEventListener("click", function () {
      closeModal();
      onConfirm();
    });
  }

  /* ---------------- dashboard data render ---------------- */
  function renderNavCounts() {
    var materials = store.getMaterials();
    var dialogues = store.getDialogues();
    var navMaterials = document.getElementById("nav-count-materials");
    var navDialogues = document.getElementById("nav-count-dialogues");
    if (navMaterials) navMaterials.textContent = String(materials.length);
    if (navDialogues) navDialogues.textContent = String(dialogues.length);
    var statMaterials = document.getElementById("stat-materials");
    var statDialogues = document.getElementById("stat-dialogues");
    var statCharacters = document.getElementById("stat-characters");
    var statCategories = document.getElementById("stat-categories");
    if (statMaterials) statMaterials.textContent = String(materials.length);
    if (statDialogues) statDialogues.textContent = String(dialogues.length);
    if (statCharacters) statCharacters.textContent = String(data.characters.length);
    if (statCategories) statCategories.textContent = String(data.categories.length);
  }

  function renderCategoryChart() {
    var mount = document.getElementById("category-chart");
    if (!mount) return;
    var materials = store.getMaterials();
    var counts = data.categories.map(function (cat) {
      return {
        cat: cat,
        count: materials.filter(function (m) { return m.category === cat.id; }).length
      };
    });
    var max = Math.max.apply(null, counts.map(function (c) { return c.count; }).concat([1]));

    mount.innerHTML = counts.map(function (item) {
      var tone = ui.tone(item.cat.tone);
      var pct = Math.round((item.count / max) * 100);
      return (
        '<div>' +
          '<div class="flex items-center justify-between text-[11px]">' +
            '<span class="flex items-center gap-1.5 font-semibold text-slate-600"><span class="h-1.5 w-1.5 rounded-full ' + tone.soft + ' ring-1 ring-current"></span>' + esc(item.cat.label) + "</span>" +
            '<span class="font-bold text-slate-500">' + item.count + "</span>" +
          "</div>" +
          '<div class="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"><div class="h-full rounded-full bg-gradient-to-r ' + tone.bar + ' transition-all duration-700" style="width:' + (item.count ? Math.max(pct, 8) : 0) + '%"></div></div>' +
        "</div>"
      );
    }).join("");
  }

  function renderRecent() {
    var mount = document.getElementById("recent-materials");
    if (!mount) return;
    var materials = store.getMaterials().slice().sort(function (a, b) {
      var ad = a.updatedAt || "";
      var bd = b.updatedAt || "";
      if (ad !== bd) return bd.localeCompare(ad);
      return Number(b.id) - Number(a.id);
    }).slice(0, 4);

    mount.innerHTML =
      '<table class="admin-table">' +
        "<thead><tr><th>Materi</th><th>Kategori</th><th>Diperbarui</th><th class=\"text-right\">Aksi</th></tr></thead>" +
        "<tbody>" +
          materials.map(function (m) {
            var cat = ui.category(m.category);
            var tone = ui.tone(cat.tone);
            return (
              "<tr>" +
                '<td><div class="flex items-center gap-3">' +
                  '<span class="flex h-8 w-8 flex-none items-center justify-center rounded-lg ' + tone.icon + '"><i data-lucide="' + (m.icon || cat.icon) + '" class="h-4 w-4"></i></span>' +
                  '<div class="min-w-0"><p class="max-w-[280px] truncate text-[11.5px] font-bold text-navy-900">' + esc(m.title) + "</p><p class=\"text-[9.5px] text-slate-500\">/" + esc(m.slug) + "</p></div>" +
                "</div></td>" +
                "<td>" + categoryBadge(m.category) + "</td>" +
                '<td class="text-[10.5px] text-slate-500">' + formatDate(m.updatedAt) + "</td>" +
                '<td class="text-right"><button type="button" data-edit-material="' + m.id + '" class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-300 hover:text-blue-700" aria-label="Edit materi"><i data-lucide="pencil" class="h-3.5 w-3.5"></i></button></td>' +
              "</tr>"
            );
          }).join("") +
        "</tbody>" +
      "</table>";
    setIcons();
  }

  function filteredMaterials() {
    var q = state.materialQuery.trim().toLowerCase();
    return store.getMaterials().filter(function (m) {
      var catOk = state.materialCategory === "all" || m.category === state.materialCategory;
      var haystack = (m.title + " " + m.slug + " " + (m.summary || "")).toLowerCase();
      return catOk && (!q || haystack.indexOf(q) >= 0);
    });
  }

  function renderMaterialsTable() {
    var tbody = document.getElementById("materials-tbody");
    var empty = document.getElementById("materials-empty");
    var count = document.getElementById("materials-count-label");
    var filterCount = document.getElementById("materials-filter-count");
    if (!tbody) return;

    var all = store.getMaterials();
    var list = filteredMaterials();
    if (count) count.textContent = String(all.length);
    if (filterCount) filterCount.textContent = list.length + " materi";

    if (!list.length) {
      tbody.innerHTML = "";
      if (empty) empty.classList.remove("hidden");
    } else {
      if (empty) empty.classList.add("hidden");
      tbody.innerHTML = list.map(function (m) {
        var cat = ui.category(m.category);
        var tone = ui.tone(cat.tone);
        return (
          "<tr>" +
            '<td><div class="flex items-center gap-3">' +
              '<span class="flex h-8 w-8 flex-none items-center justify-center rounded-lg ' + tone.icon + '"><i data-lucide="' + (m.icon || cat.icon) + '" class="h-4 w-4"></i></span>' +
              '<div class="min-w-0"><p class="max-w-[280px] truncate text-[11.5px] font-bold text-navy-900">' + esc(m.title) + "</p><p class=\"text-[9.5px] text-slate-500\">/" + esc(m.slug) + "</p></div>" +
            "</div></td>" +
            "<td>" + categoryBadge(m.category) + "</td>" +
            '<td><span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">' + esc(m.level || "Dasar") + "</span></td>" +
            '<td class="whitespace-nowrap text-[10.5px] text-slate-500">' + (m.duration || 5) + " menit</td>" +
            '<td class="whitespace-nowrap text-[10.5px] text-slate-500">' + formatDate(m.updatedAt) + "</td>" +
            '<td class="text-right"><div class="flex justify-end gap-1">' +
              '<button type="button" data-edit-material="' + m.id + '" class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-300 hover:text-blue-700" aria-label="Edit materi"><i data-lucide="pencil" class="h-3.5 w-3.5"></i></button>' +
              '<button type="button" data-delete-material="' + m.id + '" class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-300 hover:text-red-600" aria-label="Hapus materi"><i data-lucide="trash-2" class="h-3.5 w-3.5"></i></button>' +
            "</div></td>" +
          "</tr>"
        );
      }).join("");
    }
    setIcons();
  }

  function renderDialogues() {
    var tbody = document.getElementById("dialogues-tbody");
    var count = document.getElementById("dialogues-count-label");
    if (!tbody) return;
    var steps = store.getDialogues();
    if (count) count.textContent = String(steps.length);

    tbody.innerHTML = steps.map(function (step, index) {
      var char = data.characters.find(function (c) { return c.id === step.characterId; }) || data.characters[0];
      var action = ACTIONS[step.action] || ACTIONS.EXPLAIN;
      var last = index === steps.length - 1;
      return (
        "<tr>" +
          '<td class="text-[10.5px] font-bold text-slate-500">' + String(index + 1).padStart(2, "0") + "</td>" +
          '<td><div class="flex items-center gap-2.5">' + avatar(char.name, char.color) +
            '<div><p class="whitespace-nowrap text-[11px] font-bold text-navy-900">' + esc(char.name) + "</p><p class=\"text-[9.5px] text-slate-500\">" + (char.role === "GURU" ? "Guru" : "Siswa") + "</p></div>" +
          "</div></td>" +
          '<td><p class="max-w-[360px] text-[11px] leading-relaxed text-slate-600" title="' + esc(step.text) + '">' + esc(truncate(step.text, 110)) + (step.choices ? ' <span class="text-violet-600">(' + step.choices.length + " pilihan)</span>" : "") + "</p></td>" +
          '<td><span class="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[9.5px] font-bold ' + action.cls + '"><i data-lucide="' + action.icon + '" class="h-3 w-3"></i>' + action.label + "</span></td>" +
          '<td><div class="flex items-center gap-1">' +
            '<button type="button" data-dialogue-up="' + step.id + '" class="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 text-slate-500 transition hover:text-blue-700 disabled:opacity-30" aria-label="Naikkan" ' + (index === 0 ? "disabled" : "") + '><i data-lucide="arrow-up" class="h-3 w-3"></i></button>' +
            '<button type="button" data-dialogue-down="' + step.id + '" class="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 text-slate-500 transition hover:text-blue-700 disabled:opacity-30" aria-label="Turunkan" ' + (last ? "disabled" : "") + '><i data-lucide="arrow-down" class="h-3 w-3"></i></button>' +
          "</div></td>" +
          '<td class="text-right"><div class="flex justify-end gap-1">' +
            '<button type="button" data-edit-dialogue="' + step.id + '" class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-300 hover:text-blue-700" aria-label="Edit langkah"><i data-lucide="pencil" class="h-3.5 w-3.5"></i></button>' +
            '<button type="button" data-delete-dialogue="' + step.id + '" class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-300 hover:text-red-600" aria-label="Hapus langkah"><i data-lucide="trash-2" class="h-3.5 w-3.5"></i></button>' +
          "</div></td>" +
        "</tr>"
      );
    }).join("");
    setIcons();
  }

  function renderCharacters() {
    var mount = document.getElementById("character-cards");
    if (!mount) return;
    mount.innerHTML = data.characters.map(function (char) {
      var isTeacher = char.role === "GURU";
      return (
        '<div class="rounded-xl border border-slate-200/80 bg-white p-4">' +
          '<div class="flex items-center gap-3">' +
            avatar(char.name, char.color) +
            '<div class="min-w-0 flex-1"><p class="truncate text-[11.5px] font-bold text-navy-900">' + esc(char.name) + "</p><p class=\"text-[9.5px] text-slate-500\">" + (isTeacher ? "Guru · Fasilitator" : "Siswa · Peserta simulasi") + "</p></div>" +
            '<span class="rounded-full px-2 py-0.5 text-[9px] font-bold ' + (isTeacher ? "bg-amber-50 text-amber-700" : "bg-sky-50 text-sky-700") + '">' + (isTeacher ? "GURU" : "SISWA") + "</span>" +
          "</div>" +
          '<div class="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[9.5px] text-slate-500"><span>Posisi scene</span><span class="font-mono">x ' + char.position[0] + " · z " + char.position[2] + "</span></div>" +
        "</div>"
      );
    }).join("");
  }

  function renderSettings() {
    var session = state.session || store.getSession() || {};
    var name = document.getElementById("settings-name");
    var email = document.getElementById("settings-email");
    var expiry = document.getElementById("settings-expiry");
    if (name) name.textContent = session.name || "Ilham Wijaya";
    if (email) email.textContent = session.email || "ilham.wijaya@kampus.ac.id";
    if (expiry) {
      expiry.textContent = session.expiresAt
        ? new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(session.expiresAt))
        : "—";
    }
  }

  function refreshAll() {
    renderNavCounts();
    renderCategoryChart();
    renderRecent();
    renderMaterialsTable();
    renderDialogues();
    renderCharacters();
    renderSettings();
    setIcons();
  }

  /* ---------------- materials CRUD ---------------- */
  function openMaterialModal(id) {
    var existing = id ? store.getMaterials().find(function (m) { return Number(m.id) === Number(id); }) : null;
    var isEdit = !!existing;
    var material = existing || {
      title: "", slug: "", category: "pengertian", level: "Dasar", duration: 8,
      summary: "", content: "", icon: "book-open", featured: false
    };
    var autoSlug = !isEdit;

    var categoryOptions = data.categories.map(function (cat) {
      return '<option value="' + cat.id + '"' + (material.category === cat.id ? " selected" : "") + ">" + cat.label + "</option>";
    }).join("");

    openModal(
      '<form id="material-form">' +
        '<div class="flex items-start justify-between gap-4 border-b border-slate-100 p-6">' +
          '<div><h3 class="font-display text-lg font-bold text-navy-900">' + (isEdit ? "Edit materi" : "Materi baru") + "</h3><p class=\"mt-1 text-[11.5px] text-slate-500\">" + (isEdit ? "Perbarui konten dan metadata modul." : "Tambahkan modul edukasi baru ke halaman materi.") + "</p></div>" +
          '<button type="button" data-modal-close class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-600" aria-label="Tutup"><i data-lucide="x" class="h-4 w-4"></i></button>' +
        "</div>" +
        '<div class="max-h-[65vh] space-y-4 overflow-y-auto p-6">' +
          "<div><label class=\"field-label\" for=\"mf-title\">Judul materi</label><input id=\"mf-title\" class=\"field\" required maxlength=\"180\" value=\"" + esc(material.title) + "\" placeholder=\"Contoh: Mengenal Gelombang Seismik\" /><p class=\"mt-1 text-[9.5px] text-slate-500\">Judul akan tampil sebagai heading modul.</p></div>" +
          "<div><label class=\"field-label\" for=\"mf-slug\">Slug URL</label><div class=\"flex items-center gap-2\"><span class=\"rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] text-slate-500\">materi.html#</span><input id=\"mf-slug\" class=\"field\" value=\"" + esc(material.slug) + "\" placeholder=\"mengenal-gelombang-seismik\" /></div><p class=\"mt-1 text-[9.5px] text-slate-500\">Otomatis dari judul. Dapat diubah manual.</p></div>" +
          '<div class="grid gap-4 sm:grid-cols-3">' +
            "<div><label class=\"field-label\" for=\"mf-category\">Kategori</label><select id=\"mf-category\" class=\"field\">" + categoryOptions + "</select></div>" +
            "<div><label class=\"field-label\" for=\"mf-level\">Level</label><select id=\"mf-level\" class=\"field\">" + ["Dasar", "Menengah", "Lanjut"].map(function (level) { return '<option' + (material.level === level ? " selected" : "") + ">" + level + "</option>"; }).join("") + "</select></div>" +
            "<div><label class=\"field-label\" for=\"mf-duration\">Durasi (menit)</label><input id=\"mf-duration\" type=\"number\" min=\"1\" max=\"120\" class=\"field\" value=\"" + (material.duration || 5) + "\" /></div>" +
          "</div>" +
          "<div><label class=\"field-label\" for=\"mf-summary\">Ringkasan</label><textarea id=\"mf-summary\" rows=\"3\" class=\"field resize-none\" maxlength=\"320\" placeholder=\"Ringkasan singkat yang tampil pada kartu materi…\" required>" + esc(material.summary) + "</textarea></div>" +
          "<div><label class=\"field-label\" for=\"mf-content\">Isi materi (HTML)</label><textarea id=\"mf-content\" rows=\"11\" class=\"field resize-y font-mono text-[11px] leading-relaxed\" placeholder=\"<p>Paragraf pembuka…</p>\" required>" + esc(material.content) + "</textarea><p class=\"mt-1 text-[9.5px] text-slate-500\">Gunakan tag HTML: &lt;h2 id=\"...\"&gt;, &lt;p&gt;, &lt;ul&gt;, &lt;table&gt;, atau callout.</p></div>" +
          '<label class="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[11.5px] font-semibold text-slate-600"><input id="mf-featured" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-500"' + (material.featured ? " checked" : "") + ' />Tampilkan sebagai materi pilihan di beranda</label>' +
        "</div>" +
        '<div class="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 p-5">' +
          '<span class="flex items-center gap-1.5 text-[9.5px] text-slate-500"><i data-lucide="hard-drive" class="h-3 w-3"></i>Data demo lokal</span>' +
          '<div class="flex gap-2"><button type="button" data-modal-close class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11.5px] font-bold text-slate-600 hover:bg-slate-50">Batal</button><button type="submit" class="rounded-xl bg-gradient-to-r from-[#047857] to-[#059669] px-4 py-2.5 text-[11.5px] font-bold text-white shadow-lg shadow-blue-900/20">' + (isEdit ? "Simpan perubahan" : "Tambah materi") + "</button></div>" +
        "</div>" +
      "</form>",
      { wide: true }
    );

    var titleInput = document.getElementById("mf-title");
    var slugInput = document.getElementById("mf-slug");
    titleInput.addEventListener("input", function () {
      if (autoSlug) slugInput.value = store.slugify(titleInput.value);
    });
    slugInput.addEventListener("input", function () { autoSlug = false; });
    var categorySelect = document.getElementById("mf-category");
    categorySelect.addEventListener("change", function () {
      if (!isEdit) {
        var cat = ui.category(categorySelect.value);
        material.icon = cat.icon;
      }
    });

    document.getElementById("material-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var title = titleInput.value.trim();
      var summary = document.getElementById("mf-summary").value.trim();
      var content = document.getElementById("mf-content").value.trim();
      var duration = Number(document.getElementById("mf-duration").value) || 5;

      if (!title) {
        window.showToast("Judul materi wajib diisi.", "error");
        titleInput.focus();
        return;
      }
      if (!summary) {
        window.showToast("Ringkasan materi wajib diisi.", "error");
        return;
      }
      if (content.length < 20) {
        window.showToast("Isi materi minimal 20 karakter.", "error");
        return;
      }

      var cat = ui.category(categorySelect.value);
      var payload = {
        id: material.id,
        title: title,
        slug: slugInput.value.trim() || store.slugify(title),
        category: categorySelect.value,
        level: document.getElementById("mf-level").value,
        duration: Math.min(120, Math.max(1, duration)),
        summary: summary,
        content: content,
        icon: material.icon || cat.icon,
        featured: document.getElementById("mf-featured").checked,
        createdAt: material.createdAt,
        updatedAt: new Date().toISOString()
      };

      store.upsertMaterial(payload);
      closeModal();
      refreshAll();
      window.showToast(isEdit ? "Materi berhasil diperbarui." : "Materi baru berhasil ditambahkan.", "success");
    });
  }

  function deleteMaterial(id) {
    var material = store.getMaterials().find(function (m) { return Number(m.id) === Number(id); });
    if (!material) return;
    openConfirm(
      "Hapus materi ini?",
      "Materi <strong class=\"font-bold text-slate-700\">" + esc(material.title) + "</strong> akan dihapus dari situs publik dan tidak dapat dikembalikan (kecuali reset data demo).",
      function () {
        store.deleteMaterial(id);
        refreshAll();
        window.showToast("Materi berhasil dihapus.", "success");
      },
      { confirmText: "Hapus materi" }
    );
  }

  /* ---------------- dialogue CRUD ---------------- */
  function actionOptions(selected) {
    return Object.keys(ACTIONS).map(function (key) {
      return '<option value="' + key + '"' + (selected === key ? " selected" : "") + ">" + ACTIONS[key].label + " (" + key + ")</option>";
    }).join("");
  }

  function openDialogueModal(id) {
    var steps = store.getDialogues();
    var existing = id ? steps.find(function (s) { return Number(s.id) === Number(id); }) : null;
    var isEdit = !!existing;
    var step = existing || { id: null, characterId: "guru", action: "EXPLAIN", text: "" };

    var charOptions = data.characters.map(function (char) {
      return '<option value="' + char.id + '"' + (step.characterId === char.id ? " selected" : "") + ">" + char.name + " · " + (char.role === "GURU" ? "Guru" : "Siswa") + "</option>";
    }).join("");

    openModal(
      '<form id="dialogue-form">' +
        '<div class="flex items-start justify-between gap-4 border-b border-slate-100 p-6">' +
          '<div><h3 class="font-display text-lg font-bold text-navy-900">' + (isEdit ? "Edit langkah dialog" : "Langkah dialog baru") + '</h3><p class="mt-1 text-[11.5px] text-slate-500">Langkah akan dijalankan berurutan pada simulasi.</p></div>' +
          '<button type="button" data-modal-close class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-600" aria-label="Tutup"><i data-lucide="x" class="h-4 w-4"></i></button>' +
        "</div>" +
        '<div class="max-h-[62vh] space-y-4 overflow-y-auto p-6">' +
          '<div class="grid gap-4 sm:grid-cols-2">' +
            "<div><label class=\"field-label\" for=\"df-character\">Karakter</label><select id=\"df-character\" class=\"field\">" + charOptions + "</select></div>" +
            "<div><label class=\"field-label\" for=\"df-action\">Aksi scene</label><select id=\"df-action\" class=\"field\">" + actionOptions(step.action) + "</select></div>" +
          "</div>" +
          "<div><label class=\"field-label\" for=\"df-text\">Naskah dialog</label><textarea id=\"df-text\" rows=\"6\" class=\"field resize-none\" placeholder=\"Tulis dialog yang diucapkan karakter…\" required>" + esc(step.text) + "</textarea><p class=\"mt-1 text-[9.5px] text-slate-500\">Teks akan muncul di panel dialog simulasi. Gunakan bahasa yang jelas dan edukatif.</p></div>" +
          (step.choices ? '<div class="rounded-xl border border-violet-200 bg-violet-50 p-3.5 text-[11px] leading-relaxed text-violet-800"><strong class="font-bold">Langkah pilihan.</strong> Tiga opsi jawaban pada langkah ini dipertahankan otomatis. Untuk mengubah opsi, diperlukan editor lanjutan pada versi backend.</div>' : "") +
          '<div class="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[10.5px] leading-relaxed text-slate-500"><strong class="font-bold text-slate-700">Panduan aksi:</strong> <code class="rounded bg-white px-1 font-mono">SHAKE</code> memicu guncangan, <code class="rounded bg-white px-1 font-mono">DROP_COVER</code> membuat karakter berlindung, <code class="rounded bg-white px-1 font-mono">EVACUATE</code> memulai evakuasi, dan <code class="rounded bg-white px-1 font-mono">ASSEMBLY</code> mengumpulkan karakter di titik kumpul.</div>' +
        "</div>" +
        '<div class="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 p-5">' +
          '<span class="flex items-center gap-1.5 text-[9.5px] text-slate-500"><i data-lucide="list-ordered" class="h-3 w-3"></i>Urutan otomatis</span>' +
          '<div class="flex gap-2"><button type="button" data-modal-close class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[11.5px] font-bold text-slate-600 hover:bg-slate-50">Batal</button><button type="submit" class="rounded-xl bg-gradient-to-r from-[#047857] to-[#059669] px-4 py-2.5 text-[11.5px] font-bold text-white shadow-lg shadow-blue-900/20">' + (isEdit ? "Simpan perubahan" : "Tambah langkah") + "</button></div>" +
        "</div>" +
      "</form>"
    );

    document.getElementById("dialogue-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var text = document.getElementById("df-text").value.trim();
      if (!text) {
        window.showToast("Naskah dialog wajib diisi.", "error");
        return;
      }
      store.upsertDialogue({
        id: step.id,
        characterId: document.getElementById("df-character").value,
        action: document.getElementById("df-action").value,
        text: text,
        choices: step.choices
      });
      closeModal();
      refreshAll();
      window.showToast(isEdit ? "Langkah dialog diperbarui." : "Langkah dialog ditambahkan.", "success");
    });
  }

  function deleteDialogue(id) {
    var steps = store.getDialogues();
    var step = steps.find(function (s) { return Number(s.id) === Number(id); });
    if (!step) return;
    var char = data.characters.find(function (c) { return c.id === step.characterId; }) || { name: "Karakter" };
    openConfirm(
      "Hapus langkah dialog?",
      "Langkah dari <strong class=\"font-bold text-slate-700\">" + esc(char.name) + "</strong> akan dihapus dari skenario simulasi.",
      function () {
        store.deleteDialogue(id);
        refreshAll();
        window.showToast("Langkah dialog dihapus.", "success");
      },
      { confirmText: "Hapus langkah" }
    );
  }

  function moveDialogue(id, direction) {
    var steps = store.getDialogues();
    var index = steps.findIndex(function (s) { return Number(s.id) === Number(id); });
    var target = index + direction;
    if (index < 0 || target < 0 || target >= steps.length) return;
    var temp = steps[index];
    steps[index] = steps[target];
    steps[target] = temp;
    steps.forEach(function (step, i) { step.id = i + 1; });
    store.saveDialogues(steps);
    refreshAll();
    window.showToast("Urutan langkah diperbarui.", "info");
  }

  /* ---------------- panel routing ---------------- */
  function setPanel(name, updateHash) {
    if (!PANELS[name]) name = "ringkasan";
    state.panel = name;

    document.querySelectorAll(".admin-panel").forEach(function (panel) {
      panel.classList.toggle("is-active", panel.id === "panel-" + name);
    });
    document.querySelectorAll("[data-panel]").forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-panel") === name);
    });

    var title = document.getElementById("topbar-title");
    var subtitle = document.getElementById("topbar-subtitle");
    if (title) title.textContent = PANELS[name].title;
    if (subtitle) subtitle.textContent = PANELS[name].subtitle;

    if (updateHash !== false && window.location.hash !== "#" + name) {
      try { history.replaceState(null, "", "#" + name); } catch (err) { window.location.hash = name; }
    }

    closeSidebar();
    if (name === "ringkasan") { renderNavCounts(); renderCategoryChart(); renderRecent(); }
    if (name === "materi") renderMaterialsTable();
    if (name === "skenario") renderDialogues();
    if (name === "pengaturan") renderSettings();
    setIcons();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function routeFromHash() {
    var name = window.location.hash.replace(/^#/, "") || "ringkasan";
    setPanel(name, false);
  }

  /* ---------------- sidebar ---------------- */
  function openSidebar() {
    var sidebar = document.getElementById("admin-sidebar");
    var overlay = document.getElementById("admin-overlay");
    sidebar.classList.remove("-translate-x-full");
    sidebar.classList.add("translate-x-0");
    overlay.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    var sidebar = document.getElementById("admin-sidebar");
    var overlay = document.getElementById("admin-overlay");
    if (!sidebar || !overlay) return;
    if (window.innerWidth < 1024) {
      sidebar.classList.add("-translate-x-full");
      sidebar.classList.remove("translate-x-0");
      overlay.classList.add("hidden");
      document.body.style.overflow = "";
    }
  }

  /* ---------------- destructive actions ---------------- */
  function confirmResetMaterials() {
    openConfirm("Reset seluruh materi?", "Semua perubahan materi akan dihapus dan dikembalikan ke 8 modul awal.", function () {
      store.resetMaterials();
      refreshAll();
      window.showToast("Materi dikembalikan ke data awal.", "success");
    }, { confirmText: "Reset materi" });
  }

  function confirmResetDialogues() {
    openConfirm("Reset naskah dialog?", "Seluruh perubahan naskah akan dihapus dan dikembalikan ke skenario awal 26 langkah.", function () {
      store.resetDialogues();
      refreshAll();
      window.showToast("Naskah dialog dikembalikan ke skenario awal.", "success");
    }, { confirmText: "Reset dialog" });
  }

  function logout() {
    store.logout();
    window.location.href = "login.html";
  }

  /* ---------------- init ---------------- */
  function init() {
    state.session = store.getSession();
    if (!state.session) {
      store.requireAuth();
      return;
    }

    var year = document.getElementById("admin-year");
    if (year) year.textContent = String(new Date().getFullYear());

    var dateEl = document.getElementById("topbar-date");
    if (dateEl) {
      var label = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
      dateEl.textContent = label.charAt(0).toUpperCase() + label.slice(1);
    }

    var nameEl = document.getElementById("sidebar-user-name");
    if (nameEl) nameEl.textContent = state.session.name || "Ilham Wijaya";

    var filter = document.getElementById("admin-material-filter");
    if (filter) {
      data.categories.forEach(function (cat) {
        var option = document.createElement("option");
        option.value = cat.id;
        option.textContent = cat.label;
        filter.appendChild(option);
      });
      filter.addEventListener("change", function () {
        state.materialCategory = filter.value;
        renderMaterialsTable();
      });
    }

    var search = document.getElementById("admin-material-search");
    if (search) {
      search.addEventListener("input", function () {
        state.materialQuery = search.value;
        renderMaterialsTable();
      });
    }

    document.querySelectorAll("[data-add-material]").forEach(function (btn) {
      btn.addEventListener("click", function () { openMaterialModal(null); });
    });

    document.querySelectorAll("[data-go-panel]").forEach(function (btn) {
      btn.addEventListener("click", function () { setPanel(btn.getAttribute("data-go-panel")); });
    });

    document.querySelectorAll("[data-panel]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        setPanel(link.getAttribute("data-panel"));
      });
    });

    // delegated table actions
    document.addEventListener("click", function (event) {
      var editMat = event.target.closest("[data-edit-material]");
      if (editMat) { openMaterialModal(editMat.getAttribute("data-edit-material")); return; }
      var delMat = event.target.closest("[data-delete-material]");
      if (delMat) { deleteMaterial(delMat.getAttribute("data-delete-material")); return; }
      var editDlg = event.target.closest("[data-edit-dialogue]");
      if (editDlg) { openDialogueModal(editDlg.getAttribute("data-edit-dialogue")); return; }
      var delDlg = event.target.closest("[data-delete-dialogue]");
      if (delDlg) { deleteDialogue(delDlg.getAttribute("data-delete-dialogue")); return; }
      var up = event.target.closest("[data-dialogue-up]");
      if (up) { moveDialogue(up.getAttribute("data-dialogue-up"), -1); return; }
      var down = event.target.closest("[data-dialogue-down]");
      if (down) { moveDialogue(down.getAttribute("data-dialogue-down"), 1); }
    });

    var addDialogue = document.getElementById("add-dialogue-btn");
    if (addDialogue) addDialogue.addEventListener("click", function () { openDialogueModal(null); });

    var resetDialogues = document.getElementById("reset-dialogues-btn");
    if (resetDialogues) resetDialogues.addEventListener("click", confirmResetDialogues);

    var logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        openConfirm("Keluar dari dashboard?", "Sesi admin akan diakhiri. Anda dapat masuk kembali menggunakan akun demo.", function () {
          logout();
        }, { confirmText: "Keluar", danger: false });
      });
    }

    var logoutSettings = document.getElementById("logout-settings-btn");
    if (logoutSettings) logoutSettings.addEventListener("click", logout);

    var resetMaterialsBtn = document.getElementById("reset-materials-btn");
    if (resetMaterialsBtn) resetMaterialsBtn.addEventListener("click", confirmResetMaterials);

    var resetDialoguesSettings = document.getElementById("reset-dialogues-settings-btn");
    if (resetDialoguesSettings) resetDialoguesSettings.addEventListener("click", confirmResetDialogues);

    var resetProgress = document.getElementById("reset-progress-btn");
    if (resetProgress) {
      resetProgress.addEventListener("click", function () {
        openConfirm("Reset progres belajar?", "Semua tanda “selesai” pada halaman materi akan dihapus.", function () {
          try { localStorage.removeItem(store.keys.progress); } catch (err) { /* noop */ }
          window.showToast("Progres belajar direset.", "success");
        }, { confirmText: "Reset progres", danger: false });
      });
    }

    var resetAll = document.getElementById("reset-all-btn");
    if (resetAll) {
      resetAll.addEventListener("click", function () {
        openConfirm("Reset semua data demo?", "Materi, naskah dialog, dan progres belajar akan dikembalikan ke kondisi awal. Sesi admin tetap aktif.", function () {
          store.resetMaterials();
          store.resetDialogues();
          try { localStorage.removeItem(store.keys.progress); } catch (err) { /* noop */ }
          refreshAll();
          window.showToast("Semua data demo berhasil direset.", "success");
        }, { confirmText: "Reset semua" });
      });
    }

    document.getElementById("sidebar-open").addEventListener("click", openSidebar);
    document.getElementById("sidebar-close").addEventListener("click", closeSidebar);
    document.getElementById("admin-overlay").addEventListener("click", closeSidebar);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        var modal = document.getElementById("modal-root");
        if (modal && modal.innerHTML.trim()) closeModal();
        closeSidebar();
      }
    });

    window.addEventListener("hashchange", routeFromHash);
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1024) {
        var overlay = document.getElementById("admin-overlay");
        if (overlay) overlay.classList.add("hidden");
        document.body.style.overflow = "";
      }
    });

    refreshAll();
    routeFromHash();
  }

  function boot() {
    if (!window.GEMPA_DATA || !window.GempaStore || !window.GempaUI) {
      window.setTimeout(boot, 60);
      return;
    }
    init();
  }

  // Dashboard menyegarkan tampilan saat data segar datang dari PostgreSQL (Supabase).
  document.addEventListener("gempa:sync", function () {
    if (typeof refreshAll === "function") refreshAll();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
