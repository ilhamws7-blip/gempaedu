/* =========================================================
   GempaEdu — Mesin dialog simulasi (UI)
   Berjalan mandiri meski scene 3D gagal dimuat.
   ========================================================= */
(function () {
  "use strict";

  var PHASES = ["Pengenalan", "Tanya jawab", "Guncangan", "Mitigasi", "Evakuasi"];
  var AUTO_DELAY = 5600;

  var state = {
    index: 0,
    auto: false,
    timer: null,
    answered: false,
    choicePending: false,
    finished: false,
    sceneReady: false,
    waitSpeech: false,
    tocTimer: null
  };

  var steps = [];
  var characters = [];
  var els = {};

  /* ---------- Suara narasi (Web Speech API / TTS) ---------- */
  var VOICE_KEY = "gempa_voice_v1";
  var voice = {
    supported: typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined",
    enabled: false
  };

  function voicePref() {
    try { return localStorage.getItem(VOICE_KEY) === "1"; } catch (err) { return false; }
  }

  function setVoicePref(on) {
    try { localStorage.setItem(VOICE_KEY, on ? "1" : "0"); } catch (err) { /* noop */ }
  }

  function pickIndonesianVoice() {
    if (!voice.supported) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    for (var i = 0; i < voices.length; i++) {
      if ((voices[i].lang || "").toLowerCase().indexOf("id") === 0) return voices[i];
    }
    return null;
  }

  /* Suara berbeda per karakter: gender + profil pitch/rate masing-masing orang */
  var GENDER = { guru: "L", budi: "L", siti: "P", rian: "L", maya: "P", doni: "L" };
  var VOICE_PROFILES = {
    guru: { pitch: 0.85, rate: 0.96 },
    budi: { pitch: 0.7, rate: 1.06 },
    siti: { pitch: 1.35, rate: 1.12 },
    rian: { pitch: 1.0, rate: 1.1 },
    maya: { pitch: 1.55, rate: 1.05 },
    doni: { pitch: 0.6, rate: 0.92 }
  };
  var speechToken = 0;

  function classifyVoices() {
    var male = null;
    var female = null;
    if (!voice.supported) return { male: male, female: female };
    var voices = window.speechSynthesis.getVoices() || [];
    for (var i = 0; i < voices.length; i++) {
      var v = voices[i];
      var lang = (v.lang || "").toLowerCase();
      var name = (v.name || "").toLowerCase();
      if (lang.indexOf("id") !== 0 && lang.indexOf("in") !== 0) continue;
      if (/female|wanita|gadis|damayanti|google/.test(name)) {
        if (!female) female = v;
      } else if (/male|ardi|pria/.test(name)) {
        if (!male) male = v;
      }
    }
    return { male: male, female: female };
  }

  function speechBusy() {
    return voice.supported && (window.speechSynthesis.speaking || window.speechSynthesis.pending);
  }

  function stopSpeaking() {
    if (!voice.supported) return;
    speechToken += 1; // batalkan rantai onend lama
    try { window.speechSynthesis.cancel(); } catch (err) { /* noop */ }
  }

  function speakStep(text, char, onEnd) {
    if (!voice.supported || !voice.enabled || !text) {
      if (onEnd) onEnd();
      return;
    }
    stopSpeaking();
    var token = ++speechToken;
    var utterance = new window.SpeechSynthesisUtterance(String(text));
    utterance.lang = "id-ID";
    var id = char && char.id ? char.id : "";
    var gender = GENDER[id] || (char && char.role === "GURU" ? "L" : "L");
    var profile = VOICE_PROFILES[id] || { pitch: 1, rate: 1 };
    var pool = classifyVoices();
    var chosen = gender === "P" ? (pool.female || pool.male) : (pool.male || pool.female);
    if (chosen) utterance.voice = chosen;
    utterance.pitch = profile.pitch;
    utterance.rate = profile.rate;
    utterance.onend = function () {
      if (token === speechToken && onEnd) onEnd();
    };
    utterance.onerror = function () {
      if (token === speechToken && onEnd) onEnd();
    };
    window.speechSynthesis.speak(utterance);
  }

  /* Jangan ganti teks selama suara belum selesai — antre hingga onend */
  function requestAdvance() {
    if (voice.enabled && speechBusy()) {
      state.waitSpeech = true;
      return;
    }
    nextStep();
  }

  function updateVoiceButton() {
    if (!els.voiceBtn) return;
    els.voiceBtn.setAttribute("aria-pressed", voice.enabled ? "true" : "false");
    els.voiceBtn.classList.toggle("border-emerald-400", voice.enabled);
    els.voiceBtn.classList.toggle("bg-emerald-50", voice.enabled);
    els.voiceBtn.classList.toggle("text-emerald-700", voice.enabled);
    var icon = voice.enabled ? "volume-2" : "volume-x";
    var label = voice.enabled ? "Suara aktif" : "Suara";
    els.voiceBtn.innerHTML = '<i data-lucide="' + icon + '" class="h-3 w-3"></i>' + label;
    setIcons();
  }

  function toggleVoice() {
    if (!voice.supported) {
      window.showToast("Browser ini tidak mendukung sintesis suara (Web Speech API).", "error");
      return;
    }
    voice.enabled = !voice.enabled;
    setVoicePref(voice.enabled);
    state.waitSpeech = false;
    if (!voice.enabled) stopSpeaking();
    else {
      var step = getStep();
      speakStep(step ? step.text : "", step ? getCharacter(step.characterId) : null);
    }
    updateVoiceButton();
  }

  function setIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

  function getStep() {
    return steps[state.index] || null;
  }

  function getCharacter(id) {
    return characters.find(function (c) { return c.id === id; }) || characters[0] || { name: "Pak Ilham", role: "GURU", color: "#f59e0b" };
  }

  function dispatch(action, characterId, extra) {
    window.dispatchEvent(new CustomEvent("sim:action", {
      detail: Object.assign({ action: action, characterId: characterId }, extra || {})
    }));
  }

  function focusCharacter(id) {
    window.dispatchEvent(new CustomEvent("sim:focus", { detail: { characterId: id } }));
  }

  /* ---------------- Roster ---------------- */
  function renderRoster() {
    if (!els.roster) return;
    els.roster.innerHTML = characters.map(function (char) {
      var isTeacher = char.role === "GURU";
      return (
        '<div data-char="' + char.id + '" class="roster-item flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition">' +
          '<span class="flex h-7 w-7 flex-none items-center justify-center rounded-full text-[10px] font-extrabold text-white ring-2 ring-white" style="background:' + (char.color || "#059669") + ";color:" + window.GempaUI.readableText(char.color || "#059669") + '">' + window.GempaUI.initials(char.name) + "</span>" +
          '<div class="min-w-0 flex-1">' +
            '<p class="truncate text-[11.5px] font-bold text-slate-700">' + char.name + "</p>" +
            '<p class="text-[9.5px] ' + (isTeacher ? "text-amber-600" : "text-slate-500") + '">' + (isTeacher ? "Guru" : "Siswa") + "</p>" +
          "</div>" +
          '<i data-lucide="mic-2" class="roster-mic hidden h-3.5 w-3.5 text-blue-600"></i>' +
        "</div>"
      );
    }).join("");
    setIcons();
  }

  function setActiveCharacter(id) {
    if (!els.roster) return;
    els.roster.querySelectorAll("[data-char]").forEach(function (row) {
      var active = row.getAttribute("data-char") === id;
      row.classList.toggle("bg-blue-50", active);
      row.classList.toggle("ring-1", active);
      row.classList.toggle("ring-blue-100", active);
      var mic = row.querySelector(".roster-mic");
      if (mic) mic.classList.toggle("hidden", !active);
    });
  }

  /* ---------------- Status & phases ---------------- */
  function setStageChip(tone, label) {
    var chip = els.statusChip;
    if (!chip) return;
    var tones = {
      green: "border-emerald-400/30 bg-[#04122b]/80 text-emerald-300",
      amber: "border-amber-400/40 bg-[#04122b]/85 text-amber-300",
      red: "border-red-400/40 bg-red-950/85 text-red-200",
      blue: "border-sky-400/35 bg-[#04122b]/85 text-sky-300"
    };
    var dots = { green: "bg-emerald-400", amber: "bg-amber-400", red: "bg-red-500", blue: "bg-sky-400" };
    chip.className = "flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10.5px] font-bold backdrop-blur " + (tones[tone] || tones.green);
    var dot = chip.querySelector("span");
    if (dot) dot.className = "h-1.5 w-1.5 rounded-full blink-dot " + (dots[tone] || dots.green);
    els.statusLabel.textContent = label;
  }

  function setSidebarStatus(tone, label, phaseIndex, phaseLabel) {
    var map = { green: "text-emerald-300", amber: "text-amber-300", red: "text-red-300", blue: "text-sky-300" };
    var dotMap = { green: "bg-emerald-400", amber: "bg-amber-400", red: "bg-red-500", blue: "bg-sky-400" };
    if (els.statusBadge) {
      els.statusBadge.textContent = label;
      els.statusBadge.className = "mt-2 font-display text-xl font-bold " + (map[tone] || map.green);
    }
    if (els.statusDot) els.statusDot.className = "h-2 w-2 rounded-full " + (dotMap[tone] || dotMap.green);
    if (els.phaseName) els.phaseName.textContent = "Fase: " + phaseLabel;
    updatePhaseList(phaseIndex);
  }

  function updatePhaseList(active) {
    if (!els.phaseList) return;
    els.phaseList.querySelectorAll("[data-phase]").forEach(function (item) {
      var index = Number(item.getAttribute("data-phase"));
      var num = item.querySelector("span");
      item.className = "flex items-center gap-2.5 transition";
      num.className = "flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-bold transition";
      if (index < active) {
        item.classList.add("text-slate-300");
        num.classList.add("bg-emerald-500/20", "text-emerald-300");
        num.innerHTML = '<i data-lucide="check" class="h-2.5 w-2.5"></i>';
      } else if (index === active) {
        item.classList.add("text-white");
        num.classList.add("bg-amber-400", "text-[#04122b]");
        num.textContent = String(index + 1);
      } else {
        item.classList.add("text-slate-500");
        num.classList.add("border", "border-white/20");
        num.textContent = String(index + 1);
      }
    });
    setIcons();
  }

  function setShaking(on) {
    if (els.canvasShake) els.canvasShake.classList.toggle("is-shaking", on);
    if (els.alarm) els.alarm.classList.toggle("hidden", !on);
    if (els.quakeAlert) els.quakeAlert.classList.toggle("hidden", !on);
  }

  function phaseFromStep(index, step) {
    var action = step.action || "EXPLAIN";
    if (action === "EVACUATE" || action === "ASSEMBLY" || action === "END") return 4;
    if (action === "STOP_SHAKE" || action === "CHOICE") return 3;
    if (action === "SHAKE" || action === "DROP_COVER") return 2;
    var ratio = steps.length > 1 ? index / (steps.length - 1) : 0;
    if (ratio < 0.16) return 0;
    if (ratio < 0.42) return 1;
    if (ratio < 0.66) return 2;
    if (ratio < 0.82) return 3;
    return 4;
  }

  /* ---------------- Dialogue ---------------- */
  function renderStep() {
    var step = getStep();
    if (!step) return;
    var char = getCharacter(step.characterId);
    var isTeacher = char.role === "GURU";
    var action = step.action || "EXPLAIN";

    // speaker
    els.speakerName.textContent = char.name;
    els.speakerRole.textContent = isTeacher ? "Guru" : "Siswa";
    els.speakerRole.className = "rounded-full px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider " +
      (isTeacher ? "bg-amber-50 text-amber-700" : "bg-sky-50 text-sky-700");
    els.speakerAvatar.textContent = window.GempaUI.initials(char.name);
    els.speakerAvatar.style.background = "linear-gradient(135deg, " + (char.color || "#059669") + ", #04122b)";
    els.speakerAvatar.style.color = "#ffffff";

    // text (replay fade)
    els.dialogueText.classList.remove("dialogue-text");
    void els.dialogueText.offsetWidth;
    els.dialogueText.textContent = step.text;
    els.dialogueText.classList.add("dialogue-text");

    // narasi suara mengikuti teks percakapan; tunggu selesai sebelum ganti langkah
    speakStep(step.text, char, function () {
      if (state.waitSpeech) {
        state.waitSpeech = false;
        nextStep();
      }
    });

    // header progress
    els.stepCounter.textContent = "Langkah " + (state.index + 1) + " / " + steps.length;
    els.progress.style.width = Math.round(((state.index + 1) / steps.length) * 100) + "%";

    // choices
    state.choicePending = !!(step.choices && step.choices.length);
    state.answered = false;
    renderChoices(step);

    // speaker typing indicator briefly
    if (els.speakerState) {
      els.speakerState.classList.remove("hidden");
      window.clearTimeout(state.tocTimer);
      state.tocTimer = window.setTimeout(function () {
        if (els.speakerState) els.speakerState.classList.add("hidden");
      }, 1400);
    }

    // world state
    var phase = phaseFromStep(state.index, step);
    var finished = action === "END";
    state.finished = finished;

    if (action === "SHAKE") {
      setShaking(true);
      setStageChip("red", "Guncangan terdeteksi");
      setSidebarStatus("red", "Guncangan!", 2, PHASES[2]);
    } else if (action === "DROP_COVER") {
      setShaking(true);
      setStageChip("red", "Drop, Cover, Hold On");
      setSidebarStatus("red", "Berlindung", 2, PHASES[2]);
    } else if (action === "STOP_SHAKE") {
      setShaking(false);
      setStageChip("amber", "Waspada gempa susulan");
      setSidebarStatus("amber", "Waspada", 3, PHASES[3]);
    } else if (action === "CHOICE") {
      setShaking(false);
      setStageChip("amber", "Ambil keputusan");
      setSidebarStatus("amber", "Ambil keputusan", 3, PHASES[3]);
    } else if (action === "EVACUATE") {
      setShaking(false);
      setStageChip("blue", "Evakuasi berlangsung");
      setSidebarStatus("blue", "Evakuasi", 4, PHASES[4]);
    } else if (action === "ASSEMBLY") {
      setShaking(false);
      setStageChip("green", "Aman di titik kumpul");
      setSidebarStatus("green", "Aman", 4, PHASES[4]);
    } else if (finished) {
      setShaking(false);
      setStageChip("green", "Simulasi selesai");
      setSidebarStatus("green", "Selesai", 4, "Selesai");
    } else {
      setShaking(false);
      var tone = phase === 4 ? "blue" : "green";
      var label = phase === 0 ? "Kelas tenang" : phase === 1 ? "Diskusi berlangsung" : "Kelas tenang";
      setStageChip(tone, label);
      setSidebarStatus(tone, phase === 1 ? "Diskusi" : "Tenang", phase, PHASES[phase]);
    }

    // roster + scene
    setActiveCharacter(step.characterId);
    focusCharacter(step.characterId);
    dispatch(action, step.characterId);

    // next button label
    var last = state.index >= steps.length - 1;
    els.nextBtn.innerHTML = last
      ? 'Ulangi simulasi <i data-lucide="rotate-ccw" class="h-4 w-4"></i>'
      : 'Lanjut <i data-lucide="arrow-right" class="h-4 w-4"></i>';
    els.nextBtn.disabled = state.choicePending && !state.answered;

    setIcons();
    scheduleAuto();
  }

  function renderChoices(step) {
    if (!els.choiceArea || !els.choiceFeedback) return;
    els.choiceFeedback.className = "mt-3 hidden rounded-xl border px-3.5 py-3 text-[12px] leading-relaxed";
    els.choiceFeedback.innerHTML = "";

    if (!step.choices || !step.choices.length) {
      els.choiceArea.classList.add("hidden");
      els.choiceArea.innerHTML = "";
      return;
    }

    els.choiceArea.classList.remove("hidden");
    els.choiceArea.innerHTML =
      '<p class="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500"><i data-lucide="mouse-pointer-click" class="h-3.5 w-3.5"></i>Pilih tindakan Anda</p>' +
      step.choices.map(function (choice, index) {
        return '<button type="button" data-choice="' + index + '" class="choice-btn flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-[12.5px] font-semibold text-slate-700">' +
          '<span class="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-md bg-slate-100 text-[10px] font-extrabold text-slate-500">' + String.fromCharCode(65 + index) + "</span>" +
          "<span>" + choice.text + "</span></button>";
      }).join("");

    els.choiceArea.querySelectorAll("[data-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectChoice(step, Number(btn.getAttribute("data-choice")));
      });
    });
  }

  function selectChoice(step, index) {
    if (state.answered) return;
    var choice = step.choices[index];
    if (!choice) return;
    state.answered = true;

    els.choiceArea.querySelectorAll("[data-choice]").forEach(function (btn, i) {
      btn.disabled = true;
      btn.classList.add("cursor-default");
      if (step.choices[i] && step.choices[i].correct) btn.classList.add("is-correct");
    });
    var selected = els.choiceArea.querySelector('[data-choice="' + index + '"]');
    if (selected && !choice.correct) selected.classList.add("is-wrong");

    var correct = !!choice.correct;
    els.choiceFeedback.className = "mt-3 rounded-xl border px-3.5 py-3 text-[12px] leading-relaxed " +
      (correct ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800");
    els.choiceFeedback.innerHTML =
      '<span class="flex items-start gap-2"><i data-lucide="' + (correct ? "check-circle-2" : "alert-circle") + '" class="mt-0.5 h-4 w-4 flex-none"></i><span>' +
      (choice.feedback || (correct ? "Tepat!" : "Belum tepat. Perhatikan langkah yang paling aman.")) +
      "</span></span>";

    if (!correct) {
      var correctIndex = step.choices.findIndex(function (c) { return c.correct; });
      if (correctIndex >= 0) {
        var correctBtn = els.choiceArea.querySelector('[data-choice="' + correctIndex + '"]');
        if (correctBtn) correctBtn.classList.add("is-correct");
      }
    }

    els.nextBtn.disabled = false;
    setIcons();
    scheduleAuto(2400);
  }

  /* ---------------- Controls ---------------- */
  function clearAuto() {
    if (state.timer) {
      window.clearTimeout(state.timer);
      state.timer = null;
    }
  }

  function scheduleAuto(delay) {
    clearAuto();
    if (!state.auto || state.finished) return;
    if (state.choicePending && !state.answered) return;
    state.timer = window.setTimeout(function () {
      if (state.auto) requestAdvance();
    }, typeof delay === "number" ? delay : AUTO_DELAY);
  }

  function nextStep() {
    clearAuto();
    state.waitSpeech = false;
    if (state.choicePending && !state.answered) return;
    if (state.index >= steps.length - 1) {
      restart();
      return;
    }
    state.index += 1;
    renderStep();
  }

  function restart() {
    clearAuto();
    state.index = 0;
    state.answered = false;
    state.choicePending = false;
    state.finished = false;
    state.auto = false;
    state.waitSpeech = false;
    updateAutoButton();
    dispatch("RESET", null);
    setShaking(false);
    stopSpeaking();
    renderStep();
    window.showToast("Simulasi diulang dari awal.", "info");
  }

  function updateAutoButton() {
    if (!els.autoBtn) return;
    els.autoBtn.setAttribute("aria-pressed", state.auto ? "true" : "false");
    els.autoBtn.className = "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold transition " +
      (state.auto
        ? "border-emerald-300 bg-emerald-50 text-emerald-700"
        : "border-slate-200 bg-white text-slate-500 hover:border-blue-300 hover:text-blue-700");
    if (els.autoDot) els.autoDot.className = "h-1.5 w-1.5 rounded-full " + (state.auto ? "bg-emerald-500 blink-dot" : "bg-slate-300");
  }

  function toggleAuto() {
    state.auto = !state.auto;
    updateAutoButton();
    if (state.auto) {
      window.showToast("Auto-play aktif. Dialog akan berjalan otomatis.", "info");
      scheduleAuto();
    } else {
      clearAuto();
    }
  }

  /* ---------------- Scene lifecycle ---------------- */
  function hideLoader() {
    state.sceneReady = true;
    if (els.loader) {
      els.loader.style.transition = "opacity .4s ease";
      els.loader.style.opacity = "0";
      window.setTimeout(function () { els.loader.classList.add("hidden"); }, 420);
    }
  }

  function showFallback() {
    if (state.sceneReady) return;
    if (els.loader) els.loader.classList.add("hidden");
    if (els.fallback) {
      els.fallback.classList.remove("hidden");
      els.fallback.classList.add("flex");
    }
  }

  window.addEventListener("sim:ready", function () {
    state.sceneReady = true;
    hideLoader();
  });

  window.addEventListener("sim:error", function () {
    showFallback();
  });

  /* ---------------- Init ---------------- */
  function init() {
    els.dialogueText = document.getElementById("dialogue-text");
    els.speakerName = document.getElementById("speaker-name");
    els.speakerRole = document.getElementById("speaker-role");
    els.speakerAvatar = document.getElementById("speaker-avatar");
    els.speakerState = document.getElementById("speaker-state");
    els.stepCounter = document.getElementById("step-counter");
    els.progress = document.getElementById("dialogue-progress");
    els.choiceArea = document.getElementById("choice-area");
    els.choiceFeedback = document.getElementById("choice-feedback");
    els.nextBtn = document.getElementById("next-btn");
    els.autoBtn = document.getElementById("auto-btn");
    els.autoDot = document.getElementById("auto-dot");
    els.voiceBtn = document.getElementById("voice-btn");
    els.roster = document.getElementById("roster");
    els.statusChip = document.getElementById("sim-status");
    els.statusLabel = document.getElementById("sim-status-label");
    els.statusBadge = document.getElementById("status-badge");
    els.statusDot = document.getElementById("status-dot");
    els.phaseName = document.getElementById("phase-name");
    els.phaseList = document.getElementById("phase-list");
    els.loader = document.getElementById("scene-loader");
    els.fallback = document.getElementById("scene-fallback");
    els.canvasShake = document.getElementById("canvas-shake");
    els.alarm = document.getElementById("alarm-overlay");
    els.quakeAlert = document.getElementById("quake-alert");
    els.stage = document.getElementById("sim-stage");

    steps = window.GempaStore.getDialogues();
    if (!steps || !steps.length) steps = window.GEMPA_DATA.dialogues;
    characters = window.GEMPA_DATA.characters;

    renderRoster();
    renderStep();

    els.nextBtn.addEventListener("click", requestAdvance);
    document.getElementById("restart-btn").addEventListener("click", restart);
    els.autoBtn.addEventListener("click", toggleAuto);

    if (els.voiceBtn) {
      els.voiceBtn.addEventListener("click", toggleVoice);
      voice.enabled = voicePref();
      if (voice.enabled) updateVoiceButton();
      if (voice.supported) {
        // daftar voice bisa datang belakangan di beberapa browser
        window.speechSynthesis.onvoiceschanged = function () { /* noop */ };
      }
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopSpeaking();
    });
    window.addEventListener("beforeunload", stopSpeaking);

    /* ---- pemilih lingkungan simulasi (muatan lokal OKU Timur) ---- */
    var ENV_TIPS = {
      kelas: "Ruang kelas: latihan Drop, Cover, Hold On dan evakuasi lewat tangga darurat.",
      desa: "Pedesaan OKU Timur: perhatikan persawahan dan lapangan terbuka — titik kumpul jauh dari bangunan dan tiang listrik.",
      kota: "Permukiman: amati rumah rapat — jauhi dinding tak diperkuat, dan berlindung di area terbuka saat evakuasi."
    };
    var envBtns = document.querySelectorAll(".env-btn");
    var envTip = document.getElementById("env-tip");
    envBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var env = btn.getAttribute("data-env");
        if (window.showToast) window.showToast("Lingkungan diganti: " + btn.textContent.trim(), "info");
        envBtns.forEach(function (b) {
          var active = b === btn;
          b.className = "env-btn rounded-full border px-3 py-1.5 text-[11px] font-bold transition " +
            (active ? "border-emerald-500 bg-emerald-600 text-white" : "border-emerald-200 bg-white text-slate-600 hover:border-emerald-400 hover:text-emerald-700");
        });
        if (envTip) envTip.textContent = ENV_TIPS[env] || "";
        window.dispatchEvent(new CustomEvent("sim:env", { detail: { env: env } }));
      });
    });

    var fullscreen = document.getElementById("fullscreen-btn");
    if (fullscreen) {
      fullscreen.addEventListener("click", function () {
        var stage = els.stage;
        if (!document.fullscreenElement) {
          var request = stage.requestFullscreen || stage.webkitRequestFullscreen;
          if (request) {
            request.call(stage).catch(function () {
              window.showToast("Layar penuh tidak didukung browser ini.", "error");
            });
          } else {
            window.showToast("Layar penuh tidak didukung browser ini.", "error");
          }
        } else {
          document.exitFullscreen();
        }
      });
    }

    var recenter = document.getElementById("recenter-btn");
    if (recenter) {
      recenter.addEventListener("click", function () {
        dispatch("RESET_VIEW", null);
        window.showToast("Kamera dipusatkan kembali.", "info");
      });
    }

    document.addEventListener("keydown", function (event) {
      var tag = (event.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        requestAdvance();
      } else if (event.key.toLowerCase() === "r" && !event.ctrlKey && !event.metaKey) {
        restart();
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) clearAuto();
      else scheduleAuto();
    });

    if (window.SimSceneReady) hideLoader();
    window.setTimeout(function () {
      if (!state.sceneReady) showFallback();
    }, 12000);

    setIcons();
  }

  function boot() {
    if (!window.GEMPA_DATA || !window.GempaStore || !window.GempaUI) {
      window.setTimeout(boot, 60);
      return;
    }
    init();
  }

  // Perbarui langkah dialog saat data segar datang dari PostgreSQL (Supabase).
  document.addEventListener("gempa:sync", function (event) {
    if (!event.detail || event.detail.section !== "dialogues") return;
    var fresh = window.GempaStore.getDialogues();
    if (fresh && fresh.length && JSON.stringify(fresh) !== JSON.stringify(steps)) {
      steps = fresh;
      if (state.index === 0) renderStep();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
