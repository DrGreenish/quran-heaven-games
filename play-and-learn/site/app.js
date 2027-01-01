/* العب واتعلّم — client. Game content and answers come from the server only. */
(function () {
  "use strict";

  var API = "https://qhg-api.mohamedelkhodary16.workers.dev";
  var LS = {
    lang: "qhg_lang",
    player: "qhg_player",
    name: "qhg_name",
    stars: "qhg_stars",
    sound: "qhg_sound"
  };

  var I18N = {
    ar: {
      brand: "العب واتعلّم",
      brandSub: "جنة القرءان",
      eyebrow: "ألعاب تعليمية للأطفال",
      heroTitle: "العب، اسمع، واتعلّم",
      heroLede: "سبع ألعاب قصيرة بتعلّم الحروف والأرقام والتجويد والإنجليزي — بالعربي والإنجليزي، ومن غير أي إعلانات.",
      playNow: "ابدأ اللعب",
      saveProgress: "سجّل لحفظ التقدّم",
      statPlayers: "طفل مسجّل",
      statRounds: "جولة اتلعبت",
      statGames: "ألعاب",
      chooseGame: "اختار لعبة",
      chooseGameSub: "كل جولة ٦–٨ أسئلة، والنجوم بتتحفظ لو سجّلت.",
      next: "التالي",
      playAgain: "العب تاني",
      otherGames: "ألعاب تانية",
      saveNote: "سجّل رقم واتساب ولي الأمر عشان نجومك تتحفظ وتوصلك هدايا وماتريال مجانية.",
      saveNow: "سجّل دلوقتي",
      rights: "جميع الحقوق محفوظة",
      footNote: "المحتوى والألعاب ملك أكاديمية جنة القرءان. ممنوع النسخ أو إعادة الاستخدام.",
      regTitle: "سجّل معانا",
      regSub: "بيانات قليلة، ومن غير أي رسوم.",
      phoneLabel: "رقم واتساب ولي الأمر",
      childLabel: "اسم الطفل (اختياري)",
      ageLabel: "سن الطفل (اختياري)",
      regSubmit: "تسجيل",
      good: ["أحسنت!", "ممتاز!", "بطل!", "رائع!"],
      bad: "جرّب تاني",
      resultDone: "خلصت الجولة!",
      resultScore: function (s, t) { return "جاوبت " + s + " من " + t + " صح"; },
      finish: "خلص الجولة",
      saved: "تم التسجيل! نجومك هتتحفظ من دلوقتي.",
      returning: "الرقم مسجّل عندنا، رجّعنا تقدّمك.",
      consentMissing: "لازم توافق على حفظ الرقم الأول.",
      phoneBad: "اكتب رقم صحيح بكود الدولة.",
      rate: "استنى شوية وحاول تاني.",
      loading: "بنجهّز الأسئلة…",
      offline: "النت واقع شوية — جرّب تاني.",
      stars: "نجومك",
      back: "رجوع"
    },
    en: {
      brand: "Play & Learn",
      brandSub: "Quran Heaven",
      eyebrow: "Educational games for kids",
      heroTitle: "Play, listen, and learn",
      heroLede: "Seven short games for letters, numbers, tajweed and English — in Arabic and English, with no ads.",
      playNow: "Start playing",
      saveProgress: "Sign up to save progress",
      statPlayers: "kids registered",
      statRounds: "rounds played",
      statGames: "games",
      chooseGame: "Choose a game",
      chooseGameSub: "Each round is 6–8 questions. Stars are saved when you sign up.",
      next: "Next",
      playAgain: "Play again",
      otherGames: "Other games",
      saveNote: "Save the parent's WhatsApp number so your stars are kept and you get free materials and gifts.",
      saveNow: "Sign up now",
      rights: "All rights reserved",
      footNote: "Games and content belong to Quran Heaven Academy. Copying or reuse is not allowed.",
      regTitle: "Sign up",
      regSub: "A few details, and it is free.",
      phoneLabel: "Parent's WhatsApp number",
      childLabel: "Child's name (optional)",
      ageLabel: "Child's age (optional)",
      regSubmit: "Sign up",
      good: ["Well done!", "Excellent!", "You got it!", "Great!"],
      bad: "Try again",
      resultDone: "Round complete!",
      resultScore: function (s, t) { return "You answered " + s + " of " + t + " correctly"; },
      finish: "Finish round",
      saved: "You are registered. Your stars are saved from now on.",
      returning: "This number is already registered — progress restored.",
      consentMissing: "Please tick the consent box first.",
      phoneBad: "Enter a valid number with its country code.",
      rate: "Please wait a moment and try again.",
      loading: "Preparing questions…",
      offline: "Connection problem — please try again.",
      stars: "Your stars",
      back: "Back"
    }
  };

  var state = {
    lang: localStorage.getItem(LS.lang) || "ar",
    boot: null,
    games: [],
    current: null,     // {game, roundId, items, index, answers}
    stars: JSON.parse(localStorage.getItem(LS.stars) || "{}"),
    player: localStorage.getItem(LS.player) || "",
    name: localStorage.getItem(LS.name) || "",
    sound: localStorage.getItem(LS.sound) !== "0"
  };

  var $ = function (id) { return document.getElementById(id); };
  function t(key) { return I18N[state.lang][key]; }

  /* ---------- sound ---------- */
  var actx = null;
  function tone(freq, dur, type, gain) {
    if (!state.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "sine";
      o.frequency.value = freq;
      g.gain.value = gain || 0.06;
      o.connect(g); g.connect(actx.destination);
      var now = actx.currentTime;
      g.gain.setValueAtTime(gain || 0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.start(now); o.stop(now + dur);
    } catch (e) { /* silent */ }
  }
  function goodSound() { tone(660, 0.16, "sine", 0.07); setTimeout(function () { tone(880, 0.22, "sine", 0.06); }, 110); }
  function badSound() { tone(180, 0.22, "triangle", 0.05); }

  /* ---------- api ---------- */
  function api(path, opts) {
    opts = opts || {};
    var headers = { "content-type": "application/json" };
    if (opts.token) headers.authorization = "Bearer " + opts.token;
    return fetch(API + path, {
      method: opts.method || "GET",
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) {
      return r.json().then(function (data) { return { status: r.status, data: data }; });
    });
  }

  /* ---------- i18n render ---------- */
  function applyLang() {
    var html = document.documentElement;
    html.lang = state.lang;
    html.dir = state.lang === "ar" ? "rtl" : "ltr";
    var dict = I18N[state.lang];
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (dict[k] && typeof dict[k] === "string") el.textContent = dict[k];
    });
    $("langBtn").textContent = state.lang === "ar" ? "EN" : "ع";
    var consentEl = $("consentText");
    if (state.boot && state.boot.consent) consentEl.textContent = state.boot.consent[state.lang];
    renderGames();
    renderStars();
    renderWatermark();
  }

  function renderWatermark() {
    if (!state.boot) return;
    var label = (state.lang === "ar" ? "العب واتعلّم · " : "Play & Learn · ") + state.boot.code;
    var wm = $("watermark");
    wm.textContent = new Array(24).join(label + "     ");
  }

  /* ---------- games ---------- */
  function renderGames() {
    var grid = $("gamesGrid");
    if (!state.boot) return;
    grid.innerHTML = "";
    state.boot.games.forEach(function (g, i) {
      var card = document.createElement("button");
      card.className = "game-card " + g.color;
      card.style.animationDelay = (i * 40) + "ms";
      var title = state.lang === "ar" ? g.ar : g.en;
      var desc = state.lang === "ar" ? g.descAr : g.descEn;
      var stars = state.stars[g.id] || 0;
      card.innerHTML =
        '<div class="g-icon">' + g.icon + '</div>' +
        '<h3>' + title + '</h3>' +
        '<p>' + desc + '</p>' +
        '<div class="g-foot"><span class="g-stars">' + starRow(stars) + '</span>' +
        '<span class="g-play">' + (state.lang === "ar" ? "العب ←" : "Play →") + '</span></div>';
      card.addEventListener("click", function () { startGame(g); });
      grid.appendChild(card);
    });
  }

  function starRow(n) {
    var out = "";
    for (var i = 0; i < 3; i++) out += i < n ? "★" : "☆";
    return out;
  }

  function renderStars() {
    var total = 0;
    Object.keys(state.stars).forEach(function (k) { total += state.stars[k] || 0; });
    $("starsTotal").textContent = total;
  }

  function show(screen) {
    ["home", "game", "result"].forEach(function (s) {
      $("screen-" + s).classList.toggle("hidden", s !== screen);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- game flow ---------- */
  function startGame(game) {
    var lang = state.lang;
    show("game");
    $("gameIcon").textContent = game.icon;
    $("gameName").textContent = state.lang === "ar" ? game.ar : game.en;
    $("qtext").textContent = t("loading");
    $("qbig").textContent = "";
    $("options").innerHTML = "";
    $("feedback").classList.add("hidden");
    $("progressBar").style.width = "0%";

    api("/api/start", {
      method: "POST",
      body: { game: game.id, lang: lang, level: 1, code: state.boot.code }
    }).then(function (res) {
      if (res.status !== 200 || !res.data.items) { $("qtext").textContent = t("offline"); return; }
      state.current = { game: game, roundId: res.data.roundId, items: res.data.items, index: 0, correct: 0 };
      renderQuestion();
    }).catch(function () { $("qtext").textContent = t("offline"); });
  }

  function renderQuestion() {
    var c = state.current;
    var item = c.items[c.index];
    $("feedback").classList.add("hidden");
    $("qtext").textContent = item.q;
    $("qbig").textContent = item.big || "";
    $("progressBar").style.width = Math.round((c.index / c.items.length) * 100) + "%";

    var box = $("options");
    box.innerHTML = "";
    item.options.forEach(function (opt, idx) {
      var b = document.createElement("button");
      b.className = "opt";
      b.textContent = opt;
      b.addEventListener("click", function () { answer(idx, b); });
      box.appendChild(b);
    });
  }

  function answer(choice, btn) {
    var c = state.current;
    if (c.locked) return;
    c.locked = true;
    var item = c.items[c.index];

    Array.prototype.forEach.call($("options").children, function (el) { el.disabled = true; });

    api("/api/answer", {
      method: "POST",
      body: { roundId: c.roundId, i: c.index, choice: choice }
    }).then(function (res) {
      var data = res.data || {};
      if (res.status !== 200) { c.locked = false; return; }
      var correct = data.correct;
      if (correct) c.correct++;
      Array.prototype.forEach.call($("options").children, function (el, idx) {
        if (idx === data.answer) el.classList.add("correct");
        else if (idx === choice) el.classList.add("wrong");
        else el.classList.add("dim");
      });
      var fb = $("feedback");
      fb.classList.remove("hidden");
      fb.classList.toggle("bad", !correct);
      $("fbIcon").textContent = correct ? "✓" : "✕";
      var praise = t("good");
      $("fbTitle").textContent = correct ? praise[Math.floor(Math.random() * praise.length)] : t("bad");
      $("fbText").textContent = data.explain || "";
      $("nextBtn").textContent = (c.index + 1 >= c.items.length) ? t("finish") : t("next");
      if (correct) goodSound(); else badSound();
      fb.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }).catch(function () {
      c.locked = false;
    });
  }

  function nextQuestion() {
    var c = state.current;
    if (!c) return;
    c.locked = false;
    if (c.index + 1 >= c.items.length) { finishRound(); return; }
    c.index++;
    renderQuestion();
  }

  function finishRound() {
    var c = state.current;
    $("progressBar").style.width = "100%";
    api("/api/finish", {
      method: "POST",
      body: { roundId: c.roundId, player: state.player || null }
    }).then(function (res) {
      var data = res.data || {};
      var stars = data.stars || 0;
      var prev = state.stars[c.game.id] || 0;
      if (stars > prev) {
        state.stars[c.game.id] = stars;
        localStorage.setItem(LS.stars, JSON.stringify(state.stars));
      }
      if (data.player && data.player.stars) {
        state.stars = data.player.stars;
        localStorage.setItem(LS.stars, JSON.stringify(state.stars));
      }
      renderStars();

      var big = $("starsBig");
      big.innerHTML = "";
      for (var i = 0; i < 3; i++) {
        var s = document.createElement("span");
        s.textContent = i < stars ? "★" : "☆";
        s.style.color = i < stars ? "var(--gold)" : "rgba(255,255,255,.25)";
        big.appendChild(s);
      }
      $("resultTitle").textContent = t("resultDone");
      $("resultScore").textContent = t("resultScore")(data.score || 0, data.total || c.items.length);
      $("saveNote").classList.toggle("hidden", Boolean(state.player));
      show("result");
    }).catch(function () {
      show("home");
    });
  }

  /* ---------- registration ---------- */
  function openReg() {
    $("regModal").classList.remove("hidden");
    $("regMsg").textContent = "";
    $("consentText").textContent = state.boot && state.boot.consent ? state.boot.consent[state.lang] : "";
    if (state.name) $("child").value = state.name;
  }
  function closeReg() { $("regModal").classList.add("hidden"); }

  function submitReg(ev) {
    ev.preventDefault();
    var msg = $("regMsg");
    if (!$("consent").checked) { msg.textContent = t("consentMissing"); return; }
    var cc = $("cc").value;
    var phone = $("phone").value.replace(/\D/g, "");
    if (phone.length < 7) { msg.textContent = t("phoneBad"); return; }
    var btn = $("regSubmit");
    btn.disabled = true;
    msg.textContent = "";

    api("/api/register", {
      method: "POST",
      body: {
        phone: phone,
        cc: cc,
        child: $("child").value,
        age: $("age").value,
        lang: state.lang,
        consent: true,
        consentText: state.boot.consent[state.lang]
      }
    }).then(function (res) {
      btn.disabled = false;
      if (res.status === 429) { msg.textContent = t("rate"); return; }
      if (res.status !== 200 || !res.data.player) { msg.textContent = t("phoneBad"); return; }
      state.player = res.data.player;
      localStorage.setItem(LS.player, state.player);
      var childName = $("child").value.trim();
      if (childName) { state.name = childName; localStorage.setItem(LS.name, childName); }
      msg.textContent = res.data.returning ? t("returning") : t("saved");
      loadPlayer();
      setTimeout(closeReg, 1400);
    }).catch(function () {
      btn.disabled = false;
      msg.textContent = t("offline");
    });
  }

  function loadPlayer() {
    if (!state.player) return;
    api("/api/player?id=" + encodeURIComponent(state.player)).then(function (res) {
      if (res.status === 200 && res.data) {
        state.stars = res.data.stars || {};
        localStorage.setItem(LS.stars, JSON.stringify(state.stars));
        if (res.data.child) { state.name = res.data.child; localStorage.setItem(LS.name, res.data.child); }
        renderStars();
        renderGames();
      }
    }).catch(function () { /* ignore */ });
  }

  /* ---------- boot ---------- */
  function boot() {
    $("year").textContent = new Date().getFullYear();
    applyLang();

    api("/api/bootstrap").then(function (res) {
      if (res.status !== 200) return;
      state.boot = res.data;
      state.games = res.data.games;
      $("statPlayers").textContent = res.data.stats.players || 0;
      $("statRounds").textContent = res.data.stats.rounds || 0;
      applyLang();
      loadPlayer();
    }).catch(function () { /* offline: keep static copy */ });

    $("langBtn").addEventListener("click", function () {
      state.lang = state.lang === "ar" ? "en" : "ar";
      localStorage.setItem(LS.lang, state.lang);
      applyLang();
    });
    $("playBtn").addEventListener("click", function () {
      if (state.boot && state.boot.games.length) startGame(state.boot.games[0]);
      document.getElementById("gamesGrid").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    $("registerBtn").addEventListener("click", openReg);
    $("saveBtn").addEventListener("click", openReg);
    $("regClose").addEventListener("click", closeReg);
    $("regForm").addEventListener("submit", submitReg);
    $("nextBtn").addEventListener("click", nextQuestion);
    $("quitBtn").addEventListener("click", function () { show("home"); });
    $("againBtn").addEventListener("click", function () { if (state.current) startGame(state.current.game); });
    $("homeBtn").addEventListener("click", function () { show("home"); });
    $("brandHome").addEventListener("click", function (e) { e.preventDefault(); show("home"); });
    $("starsChip").addEventListener("click", function () {
      document.getElementById("gamesGrid").scrollIntoView({ behavior: "smooth", block: "center" });
    });

    document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    document.addEventListener("selectstart", function (e) { e.preventDefault(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
