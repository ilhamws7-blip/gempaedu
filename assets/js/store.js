/* =========================================================
   GempaEdu — Lapisan data lokal (cache localStorage)
   Cache ini berperan sebagai cermin cepat dari database
   PostgreSQL (Supabase). Setiap perubahan diteruskan ke
   Supabase lewat window.GempaSupabaseSync. Jika Supabase
   belum dikonfigurasi, cache menjadi penyimpanan demo
   mandiri (mode offline).
   ========================================================= */
(function () {
  "use strict";

  var KEYS = {
    materials: "gempa_materials_v1",
    dialogues: "gempa_dialogues_v1",
    progress: "gempa_progress_v1",
    auth: "gempa_auth_v1"
  };

  var DEMO_USER = {
    username: "admin",
    email: "ilhmwjy13@gmail.com",
    password: "admin123",
    name: "Ilham Wijaya S."
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (err) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  /* Teruskan perubahan cache ke database PostgreSQL (Supabase). */
  function notify(channel, payload) {
    if (window.GempaSupabaseSync && typeof window.GempaSupabaseSync[channel] === "function") {
      try { window.GempaSupabaseSync[channel](payload); } catch (err) { /* noop */ }
    }
  }

  function defaults() {
    return (window.GEMPA_DATA && window.GEMPA_DATA.materials) || [];
  }

  function defaultDialogues() {
    return (window.GEMPA_DATA && window.GEMPA_DATA.dialogues) || [];
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);
  }

  function getMaterials() {
    var list = read(KEYS.materials, null);
    if (!Array.isArray(list) || !list.length) return clone(defaults());
    return list;
  }

  function saveMaterials(list) {
    var ok = write(KEYS.materials, list);
    notify("materials", list);
    return ok;
  }

  function uniqueSlug(slug, exceptId) {
    var list = getMaterials();
    var base = slug || "materi-baru";
    var candidate = base;
    var n = 2;
    while (list.some(function (m) { return m.slug === candidate && m.id !== exceptId; })) {
      candidate = base + "-" + n;
      n += 1;
    }
    return candidate;
  }

  function upsertMaterial(data) {
    var list = getMaterials();
    var material = clone(data);
    material.title = String(material.title || "").trim();

    if (!material.id) {
      var maxId = list.reduce(function (max, item) { return Math.max(max, Number(item.id) || 0); }, 0);
      material.id = maxId + 1;
      material.createdAt = new Date().toISOString();
    }

    material.slug = uniqueSlug(slugify(material.slug || material.title), material.id);
    material.updatedAt = new Date().toISOString();

    var index = list.findIndex(function (item) { return Number(item.id) === Number(material.id); });
    if (index >= 0) list[index] = material;
    else list.unshift(material);

    saveMaterials(list);
    return material;
  }

  function deleteMaterial(id) {
    var list = getMaterials().filter(function (item) { return Number(item.id) !== Number(id); });
    return saveMaterials(list);
  }

  function resetMaterials() {
    try { localStorage.removeItem(KEYS.materials); } catch (err) { /* noop */ }
    var list = getMaterials();
    notify("materials", list);
    return list;
  }

  function getDialogues() {
    var list = read(KEYS.dialogues, null);
    if (!Array.isArray(list) || !list.length) return clone(defaultDialogues());
    return list;
  }

  function saveDialogues(list) {
    var ok = write(KEYS.dialogues, list);
    notify("dialogues", list);
    return ok;
  }

  function upsertDialogue(data) {
    var list = getDialogues();
    var step = clone(data);
    step.text = String(step.text || "").trim();

    if (!step.id) {
      var maxId = list.reduce(function (max, item) { return Math.max(max, Number(item.id) || 0); }, 0);
      step.id = maxId + 1;
    }

    var index = list.findIndex(function (item) { return Number(item.id) === Number(step.id); });
    if (index >= 0) list[index] = step;
    else list.push(step);

    list.sort(function (a, b) { return Number(a.id) - Number(b.id); });
    saveDialogues(list);
    return step;
  }

  function deleteDialogue(id) {
    var list = getDialogues().filter(function (item) { return Number(item.id) !== Number(id); });
    saveDialogues(list);
    return list;
  }

  function resetDialogues() {
    try { localStorage.removeItem(KEYS.dialogues); } catch (err) { /* noop */ }
    var list = getDialogues();
    notify("dialogues", list);
    return list;
  }

  function getCompleted() {
    var list = read(KEYS.progress, []);
    return Array.isArray(list) ? list : [];
  }

  function isCompleted(slug) {
    return getCompleted().indexOf(slug) >= 0;
  }

  function toggleCompleted(slug) {
    var list = getCompleted();
    var index = list.indexOf(slug);
    if (index >= 0) list.splice(index, 1);
    else list.push(slug);
    write(KEYS.progress, list);
    notify("progress", list);
    return list.indexOf(slug) >= 0;
  }

  function login(username, password) {
    var user = String(username || "").trim().toLowerCase();
    var validUser = user === DEMO_USER.username || user === DEMO_USER.email.toLowerCase();
    if (!validUser || password !== DEMO_USER.password) {
      return { ok: false, message: "Username atau password tidak cocok. Gunakan akun demo yang tertera." };
    }
    var session = {
      username: DEMO_USER.username,
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      loggedInAt: new Date().toISOString(),
      expiresAt: Date.now() + 8 * 60 * 60 * 1000
    };
    write(KEYS.auth, session);
    return { ok: true, session: session };
  }

  function getSession() {
    var session = read(KEYS.auth, null);
    if (!session || !session.expiresAt) return null;
    if (Date.now() > Number(session.expiresAt)) {
      logout();
      return null;
    }
    return session;
  }

  function isLoggedIn() {
    return !!getSession();
  }

  function logout() {
    try { localStorage.removeItem(KEYS.auth); } catch (err) { /* noop */ }
    if (window.GempaStore && typeof window.GempaStore.logoutAsync === "function") {
      window.GempaStore.logoutAsync();
    }
  }

  function requireAuth(redirect) {
    if (isLoggedIn()) return true;
    var target = redirect || "login.html";
    window.location.replace(target + "?next=" + encodeURIComponent(window.location.pathname.split("/").pop() || "dashboard.html"));
    return false;
  }

  window.GempaStore = {
    keys: KEYS,
    demoUser: DEMO_USER,
    slugify: slugify,
    getMaterials: getMaterials,
    saveMaterials: saveMaterials,
    upsertMaterial: upsertMaterial,
    deleteMaterial: deleteMaterial,
    resetMaterials: resetMaterials,
    getDialogues: getDialogues,
    saveDialogues: saveDialogues,
    upsertDialogue: upsertDialogue,
    deleteDialogue: deleteDialogue,
    resetDialogues: resetDialogues,
    getCompleted: getCompleted,
    isCompleted: isCompleted,
    toggleCompleted: toggleCompleted,
    login: login,
    getSession: getSession,
    isLoggedIn: isLoggedIn,
    logout: logout,
    requireAuth: requireAuth
  };
})();
