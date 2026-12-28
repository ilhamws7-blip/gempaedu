/* =========================================================
   GempaEdu — Jelajah Gempa Sumsel
   Peta kejadian gempa (data resmi BMKG), Laboratorium
   Gelombang Seismik (model edukatif), skenario mitigasi
   berbasis lingkungan OKU Timur, dan slot foto lokal.
   ========================================================= */
(function () {
  "use strict";

  var OKU_TIMUR = { lat: -3.43, lng: 104.58, nama: "Kabupaten OKU Timur (ibu kota: Martapura)" };
  var SUMSEL_BOX = { latMin: -6.6, latMax: -1.2, lngMin: 100.2, lngMax: 107.2 };
  var BMKG_URL = "https://data.bmkg.go.id/DataMKG/TEWS/gempadirasakan.json";

  var map = null;
  var markers = [];
  var allQuakes = [];
  var illustration = false;

  function setIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

  /* =========================================================
     BAGIAN 1 — PETA KEJADIAN GEMPA
     ========================================================= */

  function initMap() {
    if (typeof L === "undefined") return false;
    map = L.map("gempa-map", { scrollWheelZoom: false, zoomSnap: 0.5 }).setView([-3.1, 103.6], 7);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // penanda OKU Timur
    L.circleMarker([OKU_TIMUR.lat, OKU_TIMUR.lng], {
      radius: 9, color: "#059669", weight: 3, fillColor: "#ffffff", fillOpacity: 1
    }).addTo(map)
      .bindPopup("<strong>" + OKU_TIMUR.nama + "</strong><br>Posisi ibu kota (perkiraan). Provinsi Sumatera Selatan.")
      .openPopup();

    map.on("click", function () { map.scrollWheelZoom.enable(); });
    map.on("mouseout", function () { map.scrollWheelZoom.disable(); });
    return true;
  }

  function magColor(m) {
    if (m >= 6) return "#dc2626";
    if (m >= 5) return "#ea580c";
    if (m >= 3) return "#f59e0b";
    return "#22c55e";
  }

  function magRadius(m) {
    return 5 + Math.min(9, Math.max(0, (m - 2.5) * 2.2));
  }

  function parseNumber(value) {
    return typeof value === "number" ? value : parseFloat(String(value || "").replace(",", "."));
  }

  function normalizeQuake(entry, illustrative) {
    var lat = parseNumber(entry.Lintang);
    var lng = parseNumber(entry.Bujur);
    var mag = parseNumber(entry.Magnitude);
    var depth = parseNumber(String(entry.Kedalaman || "").replace(/[^\d.,]/g, ""));
    var when = entry.DateTime || (entry.Tanggal + " " + entry.Jam);
    var ts = Date.parse(when);
    if (isNaN(ts) && entry.Tanggal) ts = Date.parse(entry.Tanggal + " " + (entry.Jam || ""));
    return {
      lat: lat, lng: lng, mag: mag, depth: isNaN(depth) ? null : depth,
      when: when, ts: isNaN(ts) ? 0 : ts,
      wilayah: entry.Wilayah || "-",
      dirasakan: entry.Dirasakan || "",
      source: illustrative ? "Data ilustrasi" : "BMKG (data.bmkg.go.id)"
    };
  }

  function illustrativeQuakes() {
    var now = Date.now();
    var day = 24 * 60 * 60 * 1000;
    return [
      { Lintang: "-3.55", Bujur: "104.10", Magnitude: "3.2", Kedalaman: "12 km", Wilayah: "Ilustrasi: 40 km barat daya Martapura, OKU Timur", Dirasakan: "II-III MMI", DateTime: new Date(now - 3 * day).toISOString(), Tanggal: "", Jam: "" },
      { Lintang: "-4.10", Bujur: "103.60", Magnitude: "3.8", Kedalaman: "18 km", Wilayah: "Ilustrasi: dekat Ogan Komering Ulu", Dirasakan: "III MMI", DateTime: new Date(now - 9 * day).toISOString() },
      { Lintang: "-5.20", Bujur: "104.90", Magnitude: "4.4", Kedalaman: "35 km", Wilayah: "Ilustrasi: Musi Banyuasin", Dirasakan: "III-IV MMI", DateTime: new Date(now - 16 * day).toISOString() },
      { Lintang: "-3.80", Bujur: "103.20", Magnitude: "4.1", Kedalaman: "22 km", Wilayah: "Ilustrasi: Musi Rawas", Dirasakan: "III MMI", DateTime: new Date(now - 24 * day).toISOString() },
      { Lintang: "-4.90", Bujur: "102.40", Magnitude: "5.0", Kedalaman: "60 km", Wilayah: "Ilustrasi: perbatasan Sumsel–Bengkulu", Dirasakan: "IV MMI", DateTime: new Date(now - 40 * day).toISOString() }
    ];
  }

  function setStatus(mode, note) {
    var el = document.getElementById("map-status");
    if (!el) return;
    if (mode === "live") {
      el.className = "flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-[11px] font-bold text-emerald-700 shadow-sm";
      el.innerHTML = '<span class="h-2 w-2 rounded-full bg-emerald-500"></span>Data resmi BMKG · diperbarui ' + note;
    } else {
      el.className = "flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-700 shadow-sm";
      el.innerHTML = '<span class="h-2 w-2 rounded-full bg-amber-500"></span><strong>DATA ILUSTRASI</strong>&nbsp;· ' + note + ' · <a class="underline" href="https://data.bmkg.go.id/" target="_blank" rel="noopener">BMKG</a>';
    }
  }

  function clearMarkers() {
    markers.forEach(function (m) { map.removeLayer(m); });
    markers = [];
  }

  function addQuakeMarker(q) {
    if (isNaN(q.lat) || isNaN(q.lng) || isNaN(q.mag)) return;
    var marker = L.circleMarker([q.lat, q.lng], {
      radius: magRadius(q.mag),
      color: "#ffffff",
      weight: 1.5,
      fillColor: magColor(q.mag),
      fillOpacity: 0.9
    }).addTo(map);

    var html =
      "<div style='font-family:inherit;min-width:190px'>" +
      "<div style='font-weight:800;font-size:13px;color:#064e3b'>M " + q.mag.toFixed(1) + " · Kedalaman " + (q.depth != null ? q.depth + " km" : "-") + "</div>" +
      "<div style='font-size:11.5px;margin-top:2px'><strong>Waktu:</strong> " + q.when + "</div>" +
      "<div style='font-size:11.5px'><strong>Lokasi:</strong> " + q.wilayah + "</div>" +
      (q.dirasakan ? "<div style='font-size:11.5px'><strong>Dirasakan:</strong> " + q.dirasakan + "</div>" : "") +
      "<div style='font-size:10px;margin-top:4px;color:#4b6b5d'>Sumber: " + q.source + (illustration ? " (ilustrasi, bukan kejadian nyata)" : "") + "</div>" +
      "</div>";
    marker.bindPopup(html);
    marker.bindTooltip("M " + q.mag.toFixed(1) + " · " + q.when, { direction: "top" });
    markers.push(marker);
    return marker;
  }

  function inSumsel(q) {
    return q.lat >= SUMSEL_BOX.latMin && q.lat <= SUMSEL_BOX.latMax && q.lng >= SUMSEL_BOX.lngMin && q.lng <= SUMSEL_BOX.lngMax;
  }

  function applyFilters() {
    if (!map) return;
    var wilayah = document.getElementById("filter-wilayah").value;
    var minMag = parseFloat(document.getElementById("filter-mag").value) || 0;
    var days = parseFloat(document.getElementById("filter-waktu").value) || 0;
    var cutoff = days >= 9999 ? 0 : Date.now() - days * 24 * 60 * 60 * 1000;

    clearMarkers();
    var shown = allQuakes.filter(function (q) {
      if (q.mag < minMag) return false;
      if (cutoff && (!q.ts || q.ts < cutoff)) return false;
      if (wilayah === "sumsel" && !inSumsel(q)) return false;
      return true;
    });

    var listEl = document.getElementById("quake-list");
    listEl.innerHTML = "";
    var items = shown.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });

    items.forEach(function (q) {
      var marker = addQuakeMarker(q);
      var li = document.createElement("li");
      li.className = "group flex cursor-pointer items-start gap-3 rounded-xl border border-transparent px-2.5 py-2 transition hover:border-emerald-200 hover:bg-emerald-50/60";
      li.innerHTML =
        '<span class="mt-0.5 flex h-7 w-9 flex-none items-center justify-center rounded-lg text-[11px] font-extrabold text-white" style="background:' + magColor(q.mag) + ";color:" + window.GempaUI.readableText(magColor(q.mag)) + '">M' + q.mag.toFixed(1) + "</span>" +
        '<span class="min-w-0 flex-1">' +
        '<span class="block truncate text-[11.5px] font-bold text-navy-900">' + q.wilayah + "</span>" +
        '<span class="block text-[10.5px] text-slate-500">' + q.when + " · " + (q.depth != null ? q.depth + " km" : "kedalaman -") + (illustration ? " · ilustrasi" : "") + "</span>" +
        "</span>";
      li.addEventListener("click", function () {
        if (marker) {
          map.flyTo([q.lat, q.lng], 8, { duration: 0.9 });
          marker.openPopup();
        }
      });
      listEl.appendChild(li);
    });

    document.getElementById("quake-count").textContent = shown.length + " kejadian";
    if (!items.length) {
      listEl.innerHTML = '<li class="rounded-lg bg-slate-50 px-3 py-3 text-[11px] text-slate-500">Tidak ada kejadian yang cocok dengan filter.</li>';
    }
  }

  function loadQuakes() {
    fetch(BMKG_URL, { cache: "no-store" })
      .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
      .then(function (data) {
        var raw = (data.Infogempa && data.Infogempa.gempa) || [];
        allQuakes = raw.map(function (e) { return normalizeQuake(e, false); }).filter(function (q) { return !isNaN(q.lat) && !isNaN(q.lng); });
        illustration = false;
        setStatus("live", new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) + " WIB · pembaruan otomatis tiap 5 menit");
        applyFilters();
      })
      .catch(function () {
        illustration = true;
        allQuakes = illustrativeQuakes().map(function (e) { return normalizeQuake(e, true); });
        setStatus("illustrative", "feed BMKG tidak dapat diakses dari browser saat ini");
        applyFilters();
      });
  }

  /* =========================================================
     BAGIAN 2 — LABORATORIUM GELOMBANG SEISMIK
     ========================================================= */

  var lab = { mag: 5, depth: 30, dist: 120, vp: 6.0, vs: 3.5, animId: null };

  function fmt(x, digits) {
    return x.toLocaleString("id-ID", { minimumFractionDigits: digits != null ? digits : 0, maximumFractionDigits: digits != null ? digits : 0 });
  }

  function labResults() {
    var tp = lab.dist / lab.vp;
    var ts = lab.dist / lab.vs;
    var tsurf = ts * 1.3; // model edukatif: gelombang permukaan lebih lambat dari S
    var energy = Math.pow(10, 4.8 + 1.5 * lab.mag); // joule (Gutenberg–Richter)
    return { tp: tp, ts: ts, tsurf: tsurf, dt: ts - tp, energy: energy };
  }

  function updateLab(skipAnim) {
    var r = labResults();
    document.getElementById("out-mag").textContent = fmt(lab.mag, 1);
    document.getElementById("out-depth").textContent = fmt(lab.depth) + " km";
    document.getElementById("out-dist").textContent = fmt(lab.dist) + " km";
    document.getElementById("out-vp").textContent = fmt(lab.vp, 1) + " km/s";
    document.getElementById("out-vs").textContent = fmt(lab.vs, 1) + " km/s";

    document.getElementById("res-tp").textContent = fmt(r.tp, 1) + " s";
    document.getElementById("res-ts").textContent = fmt(r.ts, 1) + " s";
    document.getElementById("res-dt").textContent = fmt(r.dt, 1) + " s";
    document.getElementById("mark-tp").textContent = fmt(r.tp, 1);
    document.getElementById("mark-ts").textContent = fmt(r.ts, 1);
    document.getElementById("mark-tsurf").textContent = fmt(r.tsurf, 1);

    document.getElementById("lab-hypo").setAttribute("cy", String(150 + Math.min(72, lab.depth / 4.2)));
    document.getElementById("lab-hypo").querySelector("circle").setAttribute("cy", String(150 + Math.min(72, lab.depth / 4.2)));
    document.getElementById("lab-dist-label").textContent = "d = " + fmt(lab.dist) + " km";

    // penjelasan otomatis
    var explain = document.getElementById("lab-explain");
    var energyNote = "";
    if (lab.mag >= 6) energyNote = "Gempa besar: energi yang dilepaskan sangat besar sehingga getaran dapat dirasakan sampai jarak jauh.";
    else if (lab.mag <= 3) energyNote = "Gempa kecil: energi relatif kecil, biasanya hanya terasa di sekitar episenter.";
    else energyNote = "Gempa menengah: energi sedang, dampak bergantung pada kedalaman, jarak, dan kondisi tanah.";

    var depthNote = lab.depth <= 30
      ? "Kedalaman dangkal — getaran di permukaan cenderung terasa lebih kuat."
      : "Kedalaman " + fmt(lab.depth) + " km — semakin dalam sumbernya, getaran di permukaan umumnya melemah.";

    explain.innerHTML =
      "Pertama, gelombang P tiba di stasiun setelah <strong>" + fmt(r.tp, 1) + " s</strong>, disusul gelombang S setelah <strong>" + fmt(r.ts, 1) + " s</strong>. " +
      "Selisih <strong>S−P = " + fmt(r.dt, 1) + " s</strong> — inilah data yang dipakai seismolog untuk memperkirakan jarak episenter dari satu stasiun. " +
      energyNote + " " + depthNote + " Energi gempa pada M " + fmt(lab.mag, 1) + " ≈ <strong>" + energyToText(r.energy) + "</strong> (SI: joule).";

    drawChart(r);
    if (!skipAnim) playAnim();
  }

  function energyToText(e) {
    var units = [
      { v: 1e18, s: "EJ" }, { v: 1e15, s: "PJ" }, { v: 1e12, s: "TJ" },
      { v: 1e9, s: "GJ" }, { v: 1e6, s: "MJ" }, { v: 1e3, s: "kJ" }
    ];
    for (var i = 0; i < units.length; i++) {
      if (e >= units[i].v) return fmt(e / units[i].v, 1) + " " + units[i].s;
    }
    return fmt(e, 0) + " J";
  }

  function drawChart(r) {
    var trace = document.getElementById("chart-trace");
    var marks = document.getElementById("chart-marks");
    if (!trace || !marks) return;

    var maxT = Math.max(r.tsurf, r.ts, r.tp) * 1.25;
    var x0 = 56, x1 = 700, y0 = 140, y1 = 24;
    var toX = function (t) { return x0 + (t / maxT) * (x1 - x0); };

    var path = "M " + x0 + " " + y0;
    // garis dasar + tren amplitudo menurun
    var steps = 60;
    for (var i = 1; i <= steps; i++) {
      var t = (i / steps) * maxT;
      var amp = 0;
      if (t >= r.tp) amp += 22 * Math.exp(-(t - r.tp) / (maxT * 0.5));
      if (t >= r.ts) amp += 34 * Math.exp(-(t - r.ts) / (maxT * 0.35));
      if (t >= r.tsurf) amp += 26 * Math.exp(-(t - r.tsurf) / (maxT * 0.3));
      var y = y0 - amp;
      path += " L " + toX(t).toFixed(1) + " " + y.toFixed(1);
    }
    trace.innerHTML =
      '<path d="' + path + '" fill="none" stroke="#059669" stroke-width="2.5" stroke-linejoin="round" />';

    function mark(t, color, label, dy) {
      return '<line x1="' + toX(t) + '" y1="' + y1 + '" x2="' + toX(t) + '" y2="' + y0 + '" stroke="' + color + '" stroke-width="2" stroke-dasharray="4 4" />' +
        '<text x="' + toX(t) + '" y="' + (y1 - dy) + '" font-size="10" font-weight="800" fill="' + color + '" text-anchor="middle">' + label + "</text>";
    }
    marks.innerHTML =
      mark(r.tp, "#0d9488", "P " + fmt(r.tp, 1) + " s", 6) +
      mark(r.ts, "#d97706", "S " + fmt(r.ts, 1) + " s", 22) +
      mark(r.tsurf, "#16a34a", "Permukaan " + fmt(r.tsurf, 1) + " s", 40);
  }

  function playAnim() {
    if (lab.animId) cancelAnimationFrame(lab.animId);
    var r = labResults();
    var ringP = document.getElementById("ring-p");
    var ringS = document.getElementById("ring-s");
    var ringSurf = document.getElementById("ring-surf");
    var hypY = parseFloat(document.getElementById("lab-hypo").querySelector("circle").getAttribute("cy"));

    var maxR = Math.hypot(668 - 90, 120 - hypY);
    var realMax = Math.max(r.ts, r.tsurf);
    var speedup = 26; // animasi dipercepat
    var duration = (realMax / speedup) * 1000;
    var start = performance.now();

    function frame(now) {
      var elapsedReal = ((now - start) / 1000) * speedup;
      var rp = Math.max(0, elapsedReal * lab.vp * (maxR / (r.tp * lab.vp))) || 0;
      var rs = Math.max(0, elapsedReal * lab.vs * (maxR / (r.ts * lab.vs))) || 0;
      var rsurf = elapsedReal >= r.tsurf ? (elapsedReal - r.tsurf) * (lab.vs * 0.8) * 2.2 : 0;

      ringP.setAttribute("r", Math.min(rp, maxR).toFixed(1));
      ringS.setAttribute("r", Math.min(rs, maxR).toFixed(1));
      ringSurf.setAttribute("r", Math.min(rsurf, 320).toFixed(1));

      if (elapsedReal < realMax + 6) lab.animId = requestAnimationFrame(frame);
      else {
        ringP.setAttribute("r", "0");
        ringS.setAttribute("r", "0");
        ringSurf.setAttribute("r", "0");
      }
    }
    lab.animId = requestAnimationFrame(frame);
  }

  function initLab() {
    var bind = function (id, key, digits) {
      var el = document.getElementById(id);
      el.addEventListener("input", function () {
        lab[key] = parseFloat(el.value);
        updateLab();
      });
    };
    bind("lab-mag", "mag");
    bind("lab-depth", "depth");
    bind("lab-dist", "dist");
    bind("lab-vp", "vp", 1);
    bind("lab-vs", "vs", 1);
    document.getElementById("lab-replay").addEventListener("click", function () { playAnim(); });
    updateLab(true);
  }

  /* =========================================================
     BAGIAN 3 — SKENARIO MITIGASI LOKAL
     ========================================================= */

  var SCENARIOS = [
    {
      judul: "Gempa saat belajar di kelas",
      ikon: "school",
      latar: "Kamu sedang belajar di kelas di OKU Timur ketika lampu bergetar dan jendela berdenting. Guru berteriak menjalankan protokol.",
      pilihan: [
        { text: "Merunduk di bawah meja, lindungi kepala, pegangi kaki meja sampai guncangan berhenti", benar: true, penjelasan: "Tepat — ini inti protokol Drop, Cover, Hold On.", alasan: "Jatuhan benda dan pecahan kaca adalah bahaya utama di dalam kelas. Perlindungan kepala-leher dan bertahan di tempat aman mengurangi risiko cedera.", konsekuensi: "Kamu aman dari benda jatuh dan siap evakuasi tenang setelah guncangan berhenti.", skor: 1 },
        { text: "Berlari keluar kelas lewat pintu secepat mungkin", benar: false, penjelasan: "Belum tepat — jangan berlari saat guncangan berlangsung.", alasan: "Saat lantai bergoyang, risiko jatuh, tertabrak, dan terkena jatuhan di lorong jauh lebih besar.", konsekuensi: "Risiko terjatuh di tangga/lorong dan terkena pecahan kaca meningkat.", skor: 0 },
        { text: "Berlindung di dekat jendela agar bisa melihat ke luar", benar: false, penjelasan: "Tidak aman — jauhi kaca.", alasan: "Kaca jendela mudah pecah dan terlontar ke dalam ruangan saat struktur bergoyang.", konsekuensi: "Risiko luka sayat serius dari pecahan kaca.", skor: 0 }
      ]
    },
    {
      judul: "Gempa saat di rumah",
      ikon: "home",
      latar: "Gempa terasa di rumahmu di permukiman desa. Ada lemari tinggi, lampu gantung, dan kompor yang sedang menyala.",
      pilihan: [
        { text: "Merunduk dan berlindung di bawah meja kokoh, jauhi lemari dan jendela", benar: true, penjelasan: "Tepat — perlindungan di dalam ruangan lebih aman daripada berlari keluar.", alasan: "Struktur kokoh menahan jatuhan; menjauhi lemari tinggi menghindarkan dari benda jatuh.", konsekuensi: "Terlindung dari jatuhan dan siap bertindak setelah guncangan reda.", skor: 1 },
        { text: "Matikan kompor dulu walau harus berjalan ke dapur saat berguncang", benar: false, penjelasan: "Niatnya baik, tetapi bergerak saat berguncang berisiko.", alasan: "Cedera akibat jatuh/terkena benda jatuh lebih mungkin daripada risiko kebakaran dalam hitungan detik pertama.", konsekuensi: "Risiko terjatuh dan terkena jatuhan; matikan gas dari aman setelah guncangan berhenti.", skor: 0 },
        { text: "Bertedup di bawah meja, lalu setelah guncangan berhenti matikan gas dan evakuasi lewat tangga", benar: true, penjelasan: "Tepat — urutannya benar: aman dulu, lalu atur utilitas dan evakuasi.", alasan: "Setelah guncangan berhenti, risiko kebocoran gas dan kerusakan struktur perlu ditangani dengan tenang.", konsekuensi: "Rumah lebih aman, keluarga bisa evakuasi tertib ke titik kumpul.", skor: 1 }
      ]
    },
    {
      judul: "Gempa saat di luar, dekat persawahan",
      ikon: "wheat",
      latar: "Kamu berada di luar rumah di tepi sawah ketika guncangan datang. Di kejauhan ada tiang listrik dan bangunan.",
      pilihan: [
        { text: "Menjauh dari bangunan dan tiang listrik, lalu merunduk di area terbuka sambil melindungi kepala", benar: true, penjelasan: "Tepat — di luar ruangan: cari area terbuka dan lindungi kepala.", alasan: "Bahaya di luar ruangan berasal dari jatuhan bangunan dan jaringan listrik; area terbuka meminimalkannya.", konsekuensi: "Terhindar dari jatuhan dan bahaya kabel, aman menunggu guncangan reda.", skor: 1 },
        { text: "Berlari mendekati rumah untuk berlindung di dalam", benar: false, penjelasan: "Tidak aman — masuk ke bangunan saat guncangan berbahaya.", alasan: "Fasad dan atap dapat menjatuhkan material; di dalam tidak ada perlindungan cepat.", konsekuensi: "Risiko terkena jatuhan di ambang pintu.", skor: 0 },
        { text: "Berlindung di bawah pohon besar yang rimbun", benar: false, penjelasan: "Belum tepat — pohon besar bisa tumbang atau rontokan cabangnya.", alasan: "Getaran dapat melemahkan akar dan merontokkan dahan besar.", konsekuensi: "Risiko tertimpa pohon/cabang.", skor: 0 }
      ]
    }
  ];

  var scenarioScore = { benar: 0, dijawab: 0 };

  function renderScenarios() {
    var mount = document.getElementById("skenario-cards");
    if (!mount) return;
    mount.innerHTML = SCENARIOS.map(function (s, si) {
      var pilihan = s.pilihan.map(function (p, pi) {
        return '<button type="button" data-s="' + si + '" data-p="' + pi + '" class="choice-skenario w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-[12px] font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50/60">' + p.text + "</button>";
      }).join("");
      return (
        '<article class="reveal glow-card flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm" data-card="' + si + '">' +
        '<div class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><i data-lucide="' + s.ikon + '" class="h-4 w-4"></i></span>' +
        '<h3 class="font-display text-[15px] font-bold text-navy-900">' + s.judul + "</h3></div>" +
        '<p class="mt-2 text-[12px] leading-relaxed text-slate-600">' + s.latar + "</p>" +
        '<div class="mt-3 space-y-2">' + pilihan + "</div>" +
        '<div class="skenario-result mt-3 hidden rounded-xl border px-3.5 py-3 text-[11.5px] leading-relaxed"></div>' +
        "</article>"
      );
    }).join("");

    mount.querySelectorAll(".choice-skenario").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var si = Number(btn.getAttribute("data-s"));
        var pi = Number(btn.getAttribute("data-p"));
        answerScenario(si, pi, mount);
      });
    });
  }

  function answerScenario(si, pi, mount) {
    var card = mount.querySelector('[data-card="' + si + '"]');
    if (card.getAttribute("data-answered")) return;
    var s = SCENARIOS[si];
    var p = s.pilihan[pi];

    card.setAttribute("data-answered", "1");
    card.querySelectorAll(".choice-skenario").forEach(function (b, idx) {
      b.disabled = true;
      if (s.pilihan[idx].benar) {
        b.className = "choice-skenario w-full rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-left text-[12px] font-bold text-emerald-800";
      } else if (idx === pi) {
        b.className = "choice-skenario w-full rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-left text-[12px] font-semibold text-red-700";
      } else {
        b.className = "choice-skenario w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-[12px] font-medium text-slate-400";
      }
    });

    var box = card.querySelector(".skenario-result");
    box.className = "skenario-result mt-3 rounded-xl border px-3.5 py-3 text-[11.5px] leading-relaxed " +
      (p.benar ? "border-emerald-200 bg-emerald-50/70 text-emerald-900" : "border-amber-200 bg-amber-50/70 text-amber-900");
    box.innerHTML =
      "<p><strong>" + p.penjelasan + "</strong></p>" +
      '<p class="mt-1"><strong>Alasan ilmiah:</strong> ' + p.alasan + "</p>" +
      '<p class="mt-1"><strong>Konsekuensi:</strong> ' + p.konsekuensi + "</p>";

    scenarioScore.dijawab += 1;
    if (p.benar) scenarioScore.benar += 1;
    updateScore();
    if (window.showToast) {
      window.showToast(p.benar ? "Jawaban tepat! " + p.penjelasan : "Belum tepat. " + p.penjelasan, p.benar ? "success" : "info");
    }
  }

  function updateScore() {
    var total = SCENARIOS.length;
    document.getElementById("skenario-score").textContent = scenarioScore.benar + " / " + scenarioScore.dijawab;
    var fb = document.getElementById("skenario-feedback");
    if (scenarioScore.dijawab < total) {
      fb.textContent = "Sisa " + (total - scenarioScore.dijawab) + " skenario lagi.";
    } else if (scenarioScore.benar === total) {
      fb.textContent = "Sempurna! Kesiapsiagaanmu bagus di semua lingkungan.";
    } else {
      fb.textContent = "Bagus, coba baca ulang penjelasan pada skenario yang belum tepat.";
    }
  }

  /* =========================================================
     BAGIAN 4 — SLOT FOTO LOKAL (placeholder pintar)
     ========================================================= */

  function initPhotoSlots() {
    fetch("assets/img/lokal-manifest.json", { cache: "no-store" })
      .then(function (res) { return res.ok ? res.json() : { foto: [] }; })
      .catch(function () { return { foto: [] }; })
      .then(function (manifest) {
        var tersedia = (manifest && manifest.foto) || [];
        document.querySelectorAll("img[data-photo]").forEach(function (img) {
          var name = img.getAttribute("data-photo");
          if (tersedia.indexOf(name) < 0) return; // placeholder tetap tampil
          var src = "assets/img/" + name;
          img.src = src;
          img.addEventListener("load", function () {
            img.classList.remove("hidden");
            var ph = img.parentElement.querySelector(".photo-ph");
            if (ph) ph.classList.add("hidden");
          });
          img.addEventListener("error", function () { img.classList.add("hidden"); });
        });
      });
  }

  /* ---------------- init ---------------- */
  function init() {
    var mapOk = initMap();
    initLab();
    renderScenarios();
    updateScore();
    initPhotoSlots();
    setIcons();

    ["filter-wilayah", "filter-mag", "filter-waktu"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("change", applyFilters);
    });

    if (mapOk) {
      loadQuakes();
      // Perbarui otomatis dari BMKG setiap 5 menit agar waktu & daftar selalu segar
      window.setInterval(loadQuakes, 5 * 60 * 1000);
      window.GempaJelajah = { refresh: loadQuakes, applyFilters: applyFilters };
    } else {
      var el = document.getElementById("map-status");
      if (el) el.innerHTML = '<span class="h-2 w-2 rounded-full bg-red-400"></span>Peta gagal dimuat (koneksi/CDN)';
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
