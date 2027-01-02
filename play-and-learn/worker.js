/**
 * Quran Heaven Games — server-side API worker.
 * Game content, answer keys, scoring and the parent registry live only here.
 * (c) Mohamed Hussein — Dr Greenish. All rights reserved.
 */

const ALLOWED_ORIGINS = [
  "https://quran-heaven-games.pages.dev",
  "http://localhost:8788",
  "http://127.0.0.1:8788"
];

// APPROVED BY MOHAMED 2027-01-01 (app chat). Do not change the consent wording below
// or this version string without his explicit approval.
const CONSENT_VERSION = "v1-2027-01";
const ADMIN_USER = "admin";
const ADMIN_SALT = "qhg-2027-admin-salt";
const ADMIN_HASH = "004b75e6897304e6d2e206380a7a91ed83713d1cefa7a52b579b5e9dcc64bd4c";

/* ------------------------------------------------------------------ */
/* Content banks (never sent to the browser)                           */
/* ------------------------------------------------------------------ */

const AR_LETTERS = [
  ["أ", "أسد", "🦁"], ["ب", "بطة", "🦆"], ["ت", "تفاحة", "🍎"], ["ث", "ثعلب", "🦊"],
  ["ج", "جمل", "🐪"], ["ح", "حصان", "🐴"], ["خ", "خروف", "🐑"], ["د", "دجاجة", "🐔"],
  ["ذ", "ذرة", "🌽"], ["ر", "ريشة", "🪶"], ["ز", "زرافة", "🦒"], ["س", "سمكة", "🐟"],
  ["ش", "شمس", "☀️"], ["ص", "صقر", "🦅"], ["ض", "ضفدع", "🐸"], ["ط", "طائرة", "✈️"],
  ["ظ", "ظرف", "✉️"], ["ع", "عنب", "🍇"], ["غ", "غزال", "🦌"], ["ف", "فيل", "🐘"],
  ["ق", "قمر", "🌙"], ["ك", "كتاب", "📚"], ["ل", "ليمون", "🍋"], ["م", "موز", "🍌"],
  ["ن", "نحلة", "🐝"], ["ه", "هدهد", "🐦"], ["و", "وردة", "🌹"], ["ي", "يد", "✋"]
];

const AR_WORDS = [
  ["قمر", "🌙"], ["شمس", "☀️"], ["باب", "🚪"], ["كتاب", "📚"], ["قلم", "🖊️"],
  ["بيت", "🏠"], ["ماء", "💧"], ["نار", "🔥"], ["ورد", "🌹"], ["سمك", "🐟"],
  ["جمل", "🐪"], ["فيل", "🐘"], ["حصان", "🐴"], ["عسل", "🍯"], ["خبز", "🍞"],
  ["حليب", "🥛"], ["كرسي", "🪑"], ["مفتاح", "🔑"], ["ساعة", "⏰"], ["طائر", "🐦"],
  ["نجمة", "⭐"], ["قلب", "❤️"], ["جبل", "⛰️"], ["بحر", "🌊"], ["شجرة", "🌳"],
  ["زهرة", "🌸"], ["تفاح", "🍎"], ["موز", "🍌"], ["عنب", "🍇"], ["ليمون", "🍋"]
];

const EN_WORDS = [
  ["sun", "☀️"], ["moon", "🌙"], ["cat", "🐈"], ["dog", "🐕"], ["fish", "🐟"],
  ["book", "📚"], ["house", "🏠"], ["tree", "🌳"], ["star", "⭐"], ["water", "💧"],
  ["apple", "🍎"], ["banana", "🍌"], ["car", "🚗"], ["ball", "⚽"], ["bird", "🐦"],
  ["flower", "🌸"], ["bread", "🍞"], ["milk", "🥛"], ["clock", "⏰"], ["key", "🔑"]
];

const EN_OPPOSITES = [
  ["big", "small"], ["hot", "cold"], ["up", "down"], ["day", "night"], ["fast", "slow"],
  ["happy", "sad"], ["open", "closed"], ["tall", "short"], ["old", "new"], ["wet", "dry"],
  ["near", "far"], ["light", "dark"]
];

const SHAPES = [
  ["دائرة", "circle", "⚪"], ["مربع", "square", "⬛"], ["مثلث", "triangle", "🔺"],
  ["نجمة", "star", "⭐"], ["قلب", "heart", "❤️"], ["معين", "diamond", "🔷"]
];

const COLORS = [
  ["أحمر", "red", "🔴"], ["أزرق", "blue", "🔵"], ["أخضر", "green", "🟢"],
  ["أصفر", "yellow", "🟡"], ["برتقالي", "orange", "🟠"], ["بنفسجي", "purple", "🟣"]
];

const TRUE_FALSE = [
  { ar: "الشمس تطلع في الليل", en: "The sun rises at night", a: false },
  { ar: "الفيل أكبر من النملة", en: "An elephant is bigger than an ant", a: true },
  { ar: "الماء يتجمد في الشمس", en: "Water freezes in the sun", a: false },
  { ar: "السمكة تعيش في الماء", en: "A fish lives in water", a: true },
  { ar: "القمر نراه في النهار فقط", en: "We only see the moon in the daytime", a: false },
  { ar: "النحلة تصنع العسل", en: "A bee makes honey", a: true },
  { ar: "الثلج ساخن جدا", en: "Snow is very hot", a: false },
  { ar: "الطيور لها ريش", en: "Birds have feathers", a: true },
  { ar: "الكتاب نأكله", en: "We eat books", a: false },
  { ar: "الزرافة رقبتها طويلة", en: "A giraffe has a long neck", a: true },
  { ar: "العنكبوت ينسج بيتا", en: "A spider builds a web", a: true },
  { ar: "الفيل يطير في السماء", en: "An elephant flies in the sky", a: false },
  { ar: "الصلاة خمس مرات في اليوم", en: "Muslims pray five times a day", a: true },
  { ar: "القرآن كتاب المسلمين", en: "The Quran is the book of Muslims", a: true }
];

const TAJWEED = [
  { w: "قَدْ", rule: "qalqalah", ar: "قَدْ", en: "qad", why: { ar: "الدال ساكنة وحرف من حروف القلقلة: قُطْبُ جَدٍّ", en: "The daal is silent and it is one of the qalqalah letters: qutb jad" } },
  { w: "يَجْعَلُ", rule: "qalqalah", ar: "يَجْعَلُ", en: "yaj'alu", why: { ar: "الجيم ساكنة في وسط الكلمة، فهي مقلقلة", en: "The jeem is silent in the middle of the word, so it is qalqalah" } },
  { w: "أَبْصَارُ", rule: "qalqalah", ar: "أَبْصَارُ", en: "absaaru", why: { ar: "الباء ساكنة، وحرف القلقلة يُقلقل عند سكونه", en: "The baa is silent, and a qalqalah letter is bounced when silent" } },
  { w: "إِنَّ", rule: "ghunnah", ar: "إِنَّ", en: "inna", why: { ar: "النون مشددة، وفيها غنة بمقدار حركتين", en: "The noon has a shaddah, so it carries a ghunnah of two counts" } },
  { w: "عَمَّ", rule: "ghunnah", ar: "عَمَّ", en: "amma", why: { ar: "الميم مشددة، وفيها غنة بمقدار حركتين", en: "The meem has a shaddah, so it carries a ghunnah of two counts" } },
  { w: "قَالَ", rule: "madd", ar: "قَالَ", en: "qaala", why: { ar: "الألف بعد فتحة مد طبيعي بمقدار حركتين", en: "An alif after a fathah is a natural madd of two counts" } },
  { w: "يَقُولُ", rule: "madd", ar: "يَقُولُ", en: "yaqoolu", why: { ar: "الواو بعد ضمة مد طبيعي بمقدار حركتين", en: "A waw after a dammah is a natural madd of two counts" } },
  { w: "مِنْ نُّطْفَةٍ", rule: "idgham", ar: "مِنْ نُّطْفَةٍ", en: "min nutfah", why: { ar: "نون ساكنة بعدها نون، فتدغمان مع غنة", en: "A silent noon followed by another noon, so they merge with ghunnah" } }
];

const TAJWEED_RULES = [
  { id: "qalqalah", ar: "قلقلة", en: "Qalqalah" },
  { id: "ghunnah", ar: "غنة", en: "Ghunnah" },
  { id: "madd", ar: "مد", en: "Madd" },
  { id: "idgham", ar: "إدغام", en: "Idgham" }
];

const GAMES = [
  { id: "letters", icon: "🔤", ar: "حروفي", en: "My Letters", descAr: "اختر الكلمة اللي تبدأ بالحرف", descEn: "Pick the word that starts with the letter", color: "violet" },
  { id: "vowels", icon: "🅰️", ar: "الحركات", en: "Short Vowels", descAr: "الفتحة والكسرة والضمة", descEn: "Fatha, kasra and damma", color: "teal" },
  { id: "missing", icon: "✏️", ar: "الحرف الناقص", en: "Missing Letter", descAr: "كمّل الكلمة بالحرف الصح", descEn: "Complete the word with the right letter", color: "teal" },
  { id: "numbers", icon: "🔢", ar: "الأرقام", en: "Numbers", descAr: "اجمع واطرح بالصور", descEn: "Add and subtract with pictures", color: "amber" },
  { id: "shapes", icon: "🔷", ar: "الأشكال والألوان", en: "Shapes & Colours", descAr: "اعرف الشكل واللون", descEn: "Know the shape and the colour", color: "rose" },
  { id: "truefalse", icon: "⚖️", ar: "صح أم خطأ", en: "True or False", descAr: "فكّر واختار", descEn: "Think and choose", color: "sky" },
  { id: "tajweed", icon: "📖", ar: "حكم التجويد", en: "Tajweed Rule", descAr: "اعرف الحكم في الكلمة", descEn: "Find the rule in the word", color: "emerald" },
  { id: "english", icon: "🇬🇧", ar: "كلمات إنجليزي", en: "English Words", descAr: "الكلمة وعكسها", descEn: "Words and opposites", color: "indigo" },
  { id: "kalima", icon: "🎯", ar: "صيد الكلمة", en: "Word Hunt", descAr: "اقرأ الوصف واختار الكلمة", descEn: "Read the clue and pick the word", color: "rose" },
  { id: "madd", icon: "🌊", ar: "مداد المدّ", en: "Madd", descAr: "نوع المد وكام حركة", descEn: "Madd type and its count", color: "sky" },
  { id: "makharij", icon: "👄", ar: "مِفَرَز الحروف", en: "Makharij", descAr: "مخرج كل حرف", descEn: "Where each letter comes from", color: "amber" },
  { id: "noon", icon: "🅿️", ar: "مسار النون", en: "Noon Rules", descAr: "إظهار وإدغام وإقلاب وإخفاء", descEn: "Izhar, idgham, iqlab, ikhfa", color: "emerald" },
  { id: "wasl", icon: "🔗", ar: "وصل الحروف", en: "Letter Joining", descAr: "وصّل الحروف واقرأ الكلمة", descEn: "Join the letters into a word", color: "violet" }
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const enc = new TextEncoder();

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra }
  });
}

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "access-control-allow-origin": allow,
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "content-type,authorization",
    "access-control-max-age": "86400",
    "vary": "origin"
  };
}

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

/* ------------------------------------------------------------------ */
/* Deterministic rounds: no storage per question (KV free tier: 1k writes/day) */
/* ------------------------------------------------------------------ */

const ROUND_SECRET = "qhg-round-hmac-2027-9f3a7c1b";

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let RNG = Math.random;
function rnd(n) { return Math.floor(RNG() * n); }
function seedRng(seed) { RNG = mulberry32(seed); }

function b64u(str) {
  return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function unb64u(str) {
  const pad = str.length % 4 ? "=".repeat(4 - (str.length % 4)) : "";
  return decodeURIComponent(escape(atob(str.replace(/-/g, "+").replace(/_/g, "/") + pad)));
}

async function hmac(data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(ROUND_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 24);
}

async function makeToken(payload) {
  const body = b64u(JSON.stringify(payload));
  return body + "." + (await hmac(body));
}

async function readToken(token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 2) return null;
  if ((await hmac(parts[0])) !== parts[1]) return null;
  try { return JSON.parse(unb64u(parts[0])); } catch (e) { return null; }
}

function rid(len = 18) {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return [...bytes].map(b => alphabet[b % alphabet.length]).join("");
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr, n) {
  return shuffle(arr).slice(0, n);
}

// Invisible per-session marker: zero-width characters appended to question text.
const ZW = ["\u200b", "\u200c", "\u200d", "\u2060"];

function mark(text, code) {
  let out = text;
  for (const ch of code) {
    const v = parseInt(ch, 36) % 16;
    out += ZW[v & 3] + ZW[(v >> 2) & 3];
  }
  return out;
}

function normalizePhone(raw, country) {
  let d = String(raw || "").replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("00")) d = d.slice(2);
  if (!d) return null;
  if (country) {
    if (d.startsWith("0")) d = country + d.replace(/^0+/, "");
    else if (!d.startsWith(country) && d.length <= 11) d = country + d;
  }
  if (d.length < 8 || d.length > 15) return null;
  if (!/^\d+$/.test(d)) return null;
  return d;
}

const MEM_LIMITS = new Map();
function memLimit(key, limit, windowSec) {
  const now = Date.now();
  const bucket = Math.floor(now / (windowSec * 1000));
  const k = key + ":" + bucket;
  const cur = MEM_LIMITS.get(k) || 0;
  if (cur >= limit) return false;
  MEM_LIMITS.set(k, cur + 1);
  if (MEM_LIMITS.size > 5000) {
    for (const kk of MEM_LIMITS.keys()) { if (!kk.endsWith(":" + bucket)) MEM_LIMITS.delete(kk); }
  }
  return true;
}

async function rateLimit(env, key, limit, windowSec) {
  const bucket = `rl:${key}:${Math.floor(Date.now() / (windowSec * 1000))}`;
  const cur = parseInt((await env.KV.get(bucket)) || "0", 10);
  if (cur >= limit) return false;
  await env.KV.put(bucket, String(cur + 1), { expirationTtl: windowSec + 30 });
  return true;
}

/* ------------------------------------------------------------------ */
/* Round builders                                                      */
/* ------------------------------------------------------------------ */

function buildLetters(lang, level, code) {
  const items = [];
  const pool = pick(AR_LETTERS, 6);
  for (const [letter, word, emoji] of pool) {
    const wrongs = pick(AR_LETTERS.filter(x => x[0] !== letter), 3);
    const options = shuffle([
      { t: `${emoji} ${word}`, ok: true },
      ...wrongs.map(w => ({ t: `${w[2]} ${w[1]}`, ok: false }))
    ]);
    items.push({
      q: mark(lang === "ar" ? `أي كلمة تبدأ بحرف «${letter}»؟` : `Which word starts with the letter «${letter}»?`, code),
      big: letter,
      options: options.map(o => o.t),
      answer: options.findIndex(o => o.ok),
      explain: lang === "ar" ? `«${word}» تبدأ بحرف ${letter}` : `«${word}» starts with the letter ${letter}`
    });
  }
  return items;
}

function buildMissing(lang, level, code) {
  const items = [];
  const pool = pick(AR_WORDS, 6);
  for (const [word, emoji] of pool) {
    const idx = rnd(word.length);
    const missing = word[idx];
    const shown = word.slice(0, idx) + "…" + word.slice(idx + 1);
    const pool = [...new Set([...word.split(""), ...AR_LETTERS.map(l => l[0])])].filter(c => c !== missing);
    const options = shuffle([missing, ...pick(pool, 3)]);
    items.push({
      q: mark(lang === "ar" ? `كمّل الكلمة: ${emoji} ${shown}` : `Complete the word: ${emoji} ${shown}`, code),
      big: emoji,
      options,
      answer: options.indexOf(missing),
      explain: lang === "ar" ? `الكلمة هي «${word}»` : `The word is «${word}»`
    });
  }
  return items;
}

function buildNumbers(lang, level, code) {
  const items = [];
  for (let i = 0; i < 6; i++) {
    const max = level === 1 ? 5 : level === 2 ? 10 : 20;
    const a = 1 + rnd(max);
    const b = 1 + rnd(max);
    const plus = rnd(2) === 0;
    const x = plus ? a : Math.max(a, b);
    const y = plus ? b : Math.min(a, b);
    const res = plus ? x + y : x - y;
    const opts = new Set([res]);
    while (opts.size < 4) {
      const d = res + rnd(7) - 3;
      if (d >= 0 && d !== res) opts.add(d);
    }
    const options = shuffle([...opts]);
    const dots = "🍎".repeat(Math.min(x, 10)) + (plus ? " ➕ " : " ➖ ") + "🍎".repeat(Math.min(y, 10));
    items.push({
      q: mark(`${dots}\n${x} ${plus ? "+" : "−"} ${y} = ؟`, code),
      big: "",
      options: options.map(String),
      answer: options.indexOf(res),
      explain: lang === "ar" ? `الناتج ${res}` : `The answer is ${res}`
    });
  }
  return items;
}

function buildShapes(lang, level, code) {
  const items = [];
  const useColors = level >= 2;
  for (let i = 0; i < 6; i++) {
    const bank = useColors ? COLORS : SHAPES;
    const target = bank[rnd(bank.length)];
    const wrongs = pick(bank.filter(x => x !== target), 3);
    const name = x => (lang === "ar" ? x[0] : x[1]);
    const options = shuffle([{ t: name(target), ok: true }, ...wrongs.map(w => ({ t: name(w), ok: false }))]);
    items.push({
      q: mark(useColors ? (lang === "ar" ? "ما هذا اللون؟" : "What colour is this?") : (lang === "ar" ? "ما هذا الشكل؟" : "What shape is this?"), code),
      big: target[2],
      options: options.map(o => o.t),
      answer: options.findIndex(o => o.ok),
      explain: lang === "ar" ? `هذا ${name(target)}` : `This is ${name(target)}`
    });
  }
  return items;
}

function buildTrueFalse(lang, level, code) {
  const items = [];
  for (const row of pick(TRUE_FALSE, 6)) {
    const options = lang === "ar" ? ["صح", "خطأ"] : ["True", "False"];
    items.push({
      q: mark(lang === "ar" ? row.ar : row.en, code),
      big: "🤔",
      options,
      answer: row.a ? 0 : 1,
      explain: lang === "ar"
        ? (row.a ? "العبارة صحيحة" : "العبارة غير صحيحة")
        : (row.a ? "That statement is true" : "That statement is not true")
    });
  }
  return items;
}

function buildTajweed(lang, level, code) {
  const items = [];
  for (const row of pick(TAJWEED, 5)) {
    const options = TAJWEED_RULES.map(r => (lang === "ar" ? r.ar : r.en));
    const answer = TAJWEED_RULES.findIndex(r => r.id === row.rule);
    items.push({
      q: mark(lang === "ar" ? "ما الحكم في هذه الكلمة؟" : "Which rule is in this word?", code),
      big: lang === "ar" ? row.ar : row.en,
      options,
      answer,
      explain: row.why[lang] || row.why.ar
    });
  }
  return items;
}

function buildEnglish(lang, level, code) {
  const items = [];
  const half = Math.ceil(6 / 2);
  for (const [word, emoji] of pick(EN_WORDS, half)) {
    const wrongs = pick(EN_WORDS.filter(w => w[0] !== word), 3);
    const options = shuffle([{ t: word, ok: true }, ...wrongs.map(w => ({ t: w[0], ok: false }))]);
    items.push({
      q: mark(lang === "ar" ? "ما الكلمة الإنجليزية للصورة؟" : "What is this in English?", code),
      big: emoji,
      options: options.map(o => o.t),
      answer: options.findIndex(o => o.ok),
      explain: `This is «${word}»`
    });
  }
  for (const [a, b] of pick(EN_OPPOSITES, 6 - half)) {
    const wrongs = pick(EN_OPPOSITES.flat().filter(w => w !== b && w !== a), 3);
    const options = shuffle([{ t: b, ok: true }, ...wrongs.map(w => ({ t: w, ok: false }))]);
    items.push({
      q: mark(`What is the opposite of «${a}»?`, code),
      big: "🔁",
      options: options.map(o => o.t),
      answer: options.findIndex(o => o.ok),
      explain: `The opposite of «${a}» is «${b}»`
    });
  }
  return items;
}


/* --- rebuilt from the December games (server-side now) --- */
const KALIMA = [{"w": "قَلَم", "c": "ما يُكتب به"}, {"w": "بَاب", "c": "ما يُدخل منه"}, {"w": "نُور", "c": "ما يُضيء"}, {"w": "كِتَاب", "c": "ما يُقرأ"}, {"w": "مَاء", "c": "ما يُشرب"}, {"w": "شَمْس", "c": "تضيء في النهار"}, {"w": "قَمَر", "c": "يظهر في الليل"}, {"w": "سَمَك", "c": "يعيش في الماء"}, {"w": "بَيْت", "c": "نسكن فيه"}, {"w": "عَيْن", "c": "نرى بها"}, {"w": "جَبَل", "c": "عالٍ من الأرض"}, {"w": "نَهْر", "c": "ماء يجري"}, {"w": "زَهْر", "c": "جميل الرائحة"}, {"w": "تَمْر", "c": "حلو يُؤكل"}, {"w": "يَد", "c": "نكتب بها"}];

const MADD = [{"w": "قَالَ", "n": 2, "rule": "مدّ طبيعي"}, {"w": "يَقُولُ", "n": 2, "rule": "مدّ طبيعي"}, {"w": "فِي", "n": 2, "rule": "مدّ طبيعي"}, {"w": "دِينِ", "n": 2, "rule": "مدّ طبيعي"}, {"w": "كِتَابٌ", "n": 2, "rule": "مدّ طبيعي"}, {"w": "الضَّالِّينَ", "n": 6, "rule": "مدّ لازم"}, {"w": "الطَّامَّةُ", "n": 6, "rule": "مدّ لازم"}, {"w": "الْحَاقَّةُ", "n": 6, "rule": "مدّ لازم"}, {"w": "دَابَّةٌ", "n": 6, "rule": "مدّ لازم"}];

const MAKHARIJ = [{"l": "ء", "g": "حلق", "p": "أقصى الحلق"}, {"l": "ه", "g": "حلق", "p": "أقصى الحلق"}, {"l": "ع", "g": "حلق", "p": "وسط الحلق"}, {"l": "ح", "g": "حلق", "p": "وسط الحلق"}, {"l": "غ", "g": "حلق", "p": "أدنى الحلق"}, {"l": "خ", "g": "حلق", "p": "أدنى الحلق"}, {"l": "ق", "g": "لسان", "p": "أقصى اللسان"}, {"l": "ك", "g": "لسان", "p": "أقصى اللسان"}, {"l": "ج", "g": "لسان", "p": "وسط اللسان"}, {"l": "ش", "g": "لسان", "p": "وسط اللسان"}, {"l": "ض", "g": "لسان", "p": "حافة اللسان"}, {"l": "ن", "g": "لسان", "p": "طرف اللسان مع اللثة"}, {"l": "ر", "g": "لسان", "p": "طرف اللسان مع اللثة"}, {"l": "ل", "g": "لسان", "p": "طرف اللسان مع اللثة"}, {"l": "ث", "g": "لسان", "p": "طرف اللسان مع أطراف الثنايا العليا"}, {"l": "ذ", "g": "لسان", "p": "طرف اللسان مع أطراف الثنايا العليا"}, {"l": "ظ", "g": "لسان", "p": "طرف اللسان مع أطراف الثنايا العليا"}, {"l": "د", "g": "لسان", "p": "طرف اللسان مع أصول الثنايا"}, {"l": "ت", "g": "لسان", "p": "طرف اللسان مع أصول الثنايا"}, {"l": "ط", "g": "لسان", "p": "طرف اللسان مع أصول الثنايا"}, {"l": "ز", "g": "لسان", "p": "طرف اللسان مع أصول الثنايا السفلى"}, {"l": "س", "g": "لسان", "p": "طرف اللسان مع أصول الثنايا السفلى"}, {"l": "ص", "g": "لسان", "p": "طرف اللسان مع أصول الثنايا السفلى"}, {"l": "ف", "g": "شفتان", "p": "الشفة مع أطراف الثنايا العليا"}, {"l": "ب", "g": "شفتان", "p": "الشفتان"}, {"l": "م", "g": "شفتان", "p": "الشفتان"}];

const NOON = [{"t": "مِنْ هَادٍ", "r": "إظهار", "w": "النون الساكنة بعدها هاء من الحلق، فتُنطق واضحة"}, {"t": "مِنْ عِلْمٍ", "r": "إظهار", "w": "بعدها عين من الحلق، فتُنطق واضحة"}, {"t": "مِنْ خَيْرٍ", "r": "إظهار", "w": "بعدها خاء من الحلق، فتُنطق واضحة"}, {"t": "أَنْعَمْتَ", "r": "إظهار", "w": "بعدها عين من الحلق، فتُنطق واضحة"}, {"t": "يَنْهَوْنَ", "r": "إظهار", "w": "بعدها هاء من الحلق، فتُنطق واضحة"}, {"t": "مَنْ آمَنَ", "r": "إظهار", "w": "بعدها همزة من الحلق، فتُنطق واضحة"}, {"t": "عَلِيمٌ حَكِيمٌ", "r": "إظهار", "w": "تنوين بعده حاء من الحلق، فيُنطق واضحًا"}, {"t": "مِنْ رَبِّهِمْ", "r": "إدغام", "w": "بعدها راء، فتُدغم بغير غنّة"}, {"t": "مِنْ لَدُنْهُ", "r": "إدغام", "w": "بعدها لام، فتُدغم بغير غنّة"}, {"t": "مِنْ مَاءٍ", "r": "إدغام", "w": "بعدها ميم، فتُدغم بغنّة"}, {"t": "مِنْ نُطْفَةٍ", "r": "إدغام", "w": "بعدها نون، فتُدغم بغنّة"}, {"t": "مِنْ وَلِيٍّ", "r": "إدغام", "w": "بعدها واو، فتُدغم بغنّة"}, {"t": "أَنْ يَعْمَلَ", "r": "إدغام", "w": "بعدها ياء، فتُدغم بغنّة"}, {"t": "غَفُورٌ رَحِيمٌ", "r": "إدغام", "w": "تنوين بعده راء، فيُدغم بغير غنّة"}, {"t": "مِنْ بَعْدِ", "r": "إقلاب", "w": "بعدها باء، فتُقلب ميمًا"}, {"t": "أَنْبِئْهُمْ", "r": "إقلاب", "w": "بعدها باء، فتُقلب ميمًا"}, {"t": "مِنْ بَيْنِ", "r": "إقلاب", "w": "بعدها باء، فتُقلب ميمًا"}, {"t": "سَمِيعٌ بَصِيرٌ", "r": "إقلاب", "w": "تنوين بعده باء، فيُقلب ميمًا"}, {"t": "مِنْ قَبْلِ", "r": "إخفاء", "w": "بعدها قاف، فتُخفى مع غنّة بغير تشديد"}, {"t": "مِنْ دُونِ", "r": "إخفاء", "w": "بعدها دال، فتُخفى مع غنّة بغير تشديد"}, {"t": "يَنْصُرُ", "r": "إخفاء", "w": "بعدها صاد، فتُخفى مع غنّة بغير تشديد"}, {"t": "مِنْ سُورَةٍ", "r": "إخفاء", "w": "بعدها سين، فتُخفى مع غنّة بغير تشديد"}, {"t": "أَنْزَلَ", "r": "إخفاء", "w": "بعدها زاي، فتُخفى مع غنّة بغير تشديد"}, {"t": "مِنْ كُلِّ", "r": "إخفاء", "w": "بعدها كاف، فتُخفى مع غنّة بغير تشديد"}, {"t": "مِنْ فَضْلِهِ", "r": "إخفاء", "w": "بعدها فاء، فتُخفى مع غنّة بغير تشديد"}, {"t": "مِنْ طِينٍ", "r": "إخفاء", "w": "بعدها طاء، فتُخفى مع غنّة بغير تشديد"}];

const MADD_TYPES = ["مدّ طبيعي", "مدّ لازم", "مدّ متصل", "مدّ منفصل"];
const NOON_RULES = ["إظهار", "إدغام", "إقلاب", "إخفاء"];

function buildKalima(lang, level, code) {
  const items = [];
  for (const row of pick(KALIMA, 6)) {
    const wrongs = pick(KALIMA.filter(x => x.w !== row.w), 3);
    const options = shuffle([{ t: row.w, ok: true }, ...wrongs.map(x => ({ t: x.w, ok: false }))]);
    items.push({
      q: mark(lang === "ar" ? `أي كلمة معناها: ${row.c}؟` : `Which word means: ${row.c}?`, code),
      big: "🎯",
      options: options.map(o => o.t),
      answer: options.findIndex(o => o.ok),
      explain: lang === "ar" ? `«${row.w}» — ${row.c}` : `«${row.w}» means ${row.c}`
    });
  }
  return items;
}

function buildMadd(lang, level, code) {
  const items = [];
  for (const row of pick(MADD, 5)) {
    const options = shuffle(MADD_TYPES.slice());
    items.push({
      q: mark(lang === "ar" ? "ما نوع المد في هذه الكلمة؟" : "What kind of madd is in this word?", code),
      big: row.w,
      options,
      answer: options.indexOf(row.rule),
      explain: lang === "ar" ? `${row.rule} بمقدار ${row.n} حركات` : `${row.rule} — ${row.n} counts`
    });
  }
  return items;
}

function buildMakharij(lang, level, code) {
  const items = [];
  const places = [...new Set(MAKHARIJ.map(x => x.p))];
  for (const row of pick(MAKHARIJ, 6)) {
    const wrongs = pick(places.filter(p => p !== row.p), 3);
    const options = shuffle([{ t: row.p, ok: true }, ...wrongs.map(p => ({ t: p, ok: false }))]);
    items.push({
      q: mark(lang === "ar" ? "من أي مخرج يخرج هذا الحرف؟" : "Where does this letter come from?", code),
      big: row.l,
      options: options.map(o => o.t),
      answer: options.findIndex(o => o.ok),
      explain: lang === "ar" ? `حرف ${row.l} من ${row.p} (${row.g})` : `Letter ${row.l} comes from ${row.p}`
    });
  }
  return items;
}

function buildNoon(lang, level, code) {
  const items = [];
  for (const row of pick(NOON, 6)) {
    const options = shuffle(NOON_RULES.slice());
    items.push({
      q: mark(lang === "ar" ? "ما حكم النون الساكنة أو التنوين هنا؟" : "What is the rule of the silent noon or tanween here?", code),
      big: row.t,
      options,
      answer: options.indexOf(row.r),
      explain: lang === "ar" ? row.w : `Rule: ${row.r}`
    });
  }
  return items;
}

function buildWasl(lang, level, code) {
  const items = [];
  for (const [word, emoji] of pick(AR_WORDS, 6)) {
    const letters = [...word].join(" · ");
    const wrongs = pick(AR_WORDS.filter(w => w[0] !== word), 3);
    const options = shuffle([{ t: word, ok: true }, ...wrongs.map(w => ({ t: w[0], ok: false }))]);
    items.push({
      q: mark(lang === "ar" ? `وصّل الحروف واقرأ الكلمة: ${emoji}` : `Join the letters into a word: ${emoji}`, code),
      big: letters,
      options: options.map(o => o.t),
      answer: options.findIndex(o => o.ok),
      explain: lang === "ar" ? `الكلمة هي «${word}»` : `The word is «${word}»`
    });
  }
  return items;
}


/* --- Noor Al-Bayan part 3: short vowels (fatha / kasra / damma) --- */
const VOWEL_LETTERS = ["ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "ه", "و", "ي"];
const VOWEL_LATIN = {"ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "ḥ", "خ": "kh", "د": "d", "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "ṣ", "ض": "ḍ", "ط": "ṭ", "ظ": "ẓ", "ع": "ʿ", "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "و": "w", "ي": "y"};
const VOWEL_WORDS = [["كَتَبَ", "kataba", "kutiba", "katibu"], ["كِتَابٌ", "kitaabun", "katabaan", "kutubun"], ["عِلْمٌ", "ʿilmun", "ʿalmun", "ʿulmun"], ["نُورٌ", "nuurun", "nawrun", "neerun"], ["قَلَمٌ", "qalamun", "qilmun", "qulumun"], ["سَمِعَ", "samiʿa", "samaʿa", "sumiʿa"], ["رَجُلٌ", "rajulun", "rijlun", "rujulun"], ["جَمَلٌ", "jamalun", "jumulun", "jimilun"], ["كُتُبٌ", "kutubun", "katabun", "kitibun"], ["بَيْتٌ", "baytun", "biytun", "buytun"]];
const HARAKAT = [["َ", "Fatha", "الفتحة", "a"], ["ِ", "Kasra", "الكسرة", "i"], ["ُ", "Damma", "الضمة", "u"]];

function buildVowels(lang, level, code) {
  const items = [];
  if (level <= 2) {
    for (let n = 0; n < 8; n++) {
      const letter = VOWEL_LETTERS[rnd(VOWEL_LETTERS.length)];
      const h = HARAKAT[rnd(HARAKAT.length)];
      const shown = letter + h[0];
      if (level === 1) {
        const options = shuffle(HARAKAT.map(x => ({ t: x[1], ok: x[1] === h[1] })));
        items.push({
          q: mark("Which short vowel is on this letter?", code),
          big: shown,
          say: shown,
          options: options.map(o => o.t),
          answer: options.findIndex(o => o.ok),
          explain: `This is ${h[1]} (${h[2]}) — the short "${h[3]}" sound.`
        });
      } else {
        const base = VOWEL_LATIN[letter] || letter;
        const options = shuffle(HARAKAT.map(x => ({ t: base + x[3], ok: x[1] === h[1] })));
        items.push({
          q: mark("How do you read this syllable?", code),
          big: shown,
          say: shown,
          options: options.map(o => o.t),
          answer: options.findIndex(o => o.ok),
          explain: `${shown} is read "${base + h[3]}" — ${h[1]} (${h[2]}).`
        });
      }
    }
    return items;
  }
  for (const row of pick(VOWEL_WORDS, 6)) {
    const options = shuffle([{ t: row[1], ok: true }, { t: row[2], ok: false }, { t: row[3], ok: false }]);
    items.push({
      q: mark("Read the word: which reading is correct?", code),
      big: row[0],
      say: row[0],
      options: options.map(o => o.t),
      answer: options.findIndex(o => o.ok),
      explain: `${row[0]} is read "${row[1]}".`
    });
  }
  return items;
}

const BUILDERS = {
  vowels: buildVowels,
  kalima: buildKalima,
  madd: buildMadd,
  makharij: buildMakharij,
  noon: buildNoon,
  wasl: buildWasl,
  letters: buildLetters,
  missing: buildMissing,
  numbers: buildNumbers,
  shapes: buildShapes,
  truefalse: buildTrueFalse,
  tajweed: buildTajweed,
  english: buildEnglish
};

/* ------------------------------------------------------------------ */
/* Handler                                                             */
/* ------------------------------------------------------------------ */

async function snapshot(env) {
  const list = await env.KV.list({ prefix: "p:", limit: 1000 });
  const rows = [];
  for (const key of list.keys) {
    const raw = await env.KV.get(key.name);
    if (raw) rows.push(JSON.parse(raw));
  }
  const day = new Date().toISOString().slice(0, 10);
  const payload = { takenAt: new Date().toISOString(), count: rows.length, players: rows };
  await env.KV.put(`bk:${day}`, JSON.stringify(payload));
  const backups = await env.KV.list({ prefix: "bk:" });
  const names = backups.keys.map(k => k.name).sort();
  for (const name of names.slice(0, Math.max(0, names.length - 14))) {
    await env.KV.delete(name);
  }
  return payload.count;
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(snapshot(env).catch(() => {}));
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin") || "";
    const cors = corsHeaders(origin);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    const path = url.pathname.replace(/\/+$/, "") || "/";
    const ip = request.headers.get("cf-connecting-ip") || "0.0.0.0";
    const country = (request.cf && request.cf.country) || "";

    try {
      if (path === "/api/bootstrap" && request.method === "GET") {
        const code = rid(6);
        const stats = JSON.parse((await env.KV.get("stats:global")) || '{"players":0,"rounds":0}');
        return json({
          code,
          consentVersion: CONSENT_VERSION,
          games: GAMES,
          consent: {
            ar: "أوافق على حفظ رقم واتساب ولي الأمر لاستخدامه في حفظ تقدّم الطفل وإرسال مواد وهدايا تعليمية وعروض من أكاديمية جنة القرءان، وأستطيع طلب حذف الرقم في أي وقت.",
            en: "I agree to save the parent's WhatsApp number to keep the child's progress and to send free learning materials, gifts and offers from Quran Heaven Academy. I can ask for it to be deleted at any time."
          },
          stats
        }, 200, cors);
      }

      if (path === "/api/start" && request.method === "POST") {
        if (!memLimit("start:" + ip, 120, 3600)) return json({ error: "rate" }, 429, cors);
        const body = await request.json().catch(() => ({}));
        const game = String(body.game || "");
        const lang = body.lang === "en" ? "en" : "ar";
        const level = Math.min(3, Math.max(1, parseInt(body.level || 1, 10)));
        if (!BUILDERS[game]) return json({ error: "game" }, 400, cors);

        // deterministic round: the same seed always rebuilds the same questions and answers,
        // so nothing has to be stored per question.
        const seed = crypto.getRandomValues(new Uint32Array(1))[0] >>> 0;
        const code = seed.toString(36).slice(0, 6).padEnd(6, "0");
        seedRng(seed);
        const items = BUILDERS[game](lang, level, code).slice(0, 8);
        const roundId = await makeToken({ g: game, l: lang, v: level, s: seed });

        return json({
          roundId,
          game,
          lang,
          level,
          total: items.length,
          items: items.map(it => ({ q: it.q, big: it.big, options: it.options, say: it.say || null }))
        }, 200, cors);
      }

      if (path === "/api/answer" && request.method === "POST") {
        if (!memLimit("ans:" + ip, 600, 3600)) return json({ error: "rate" }, 429, cors);
        const body = await request.json().catch(() => ({}));
        const payload = await readToken(String(body.roundId || ""));
        const i = parseInt(body.i, 10);
        const choice = parseInt(body.choice, 10);
        if (!payload || !BUILDERS[payload.g] || !(i >= 0)) return json({ error: "bad" }, 400, cors);

        const code = (payload.s >>> 0).toString(36).slice(0, 6).padEnd(6, "0");
        seedRng(payload.s);
        const items = BUILDERS[payload.g](payload.l, payload.v, code).slice(0, 8);
        if (i >= items.length) return json({ error: "bad" }, 400, cors);
        const item = items[i];
        if (!(choice >= 0 && choice < item.options.length)) return json({ error: "bad" }, 400, cors);

        return json({ correct: choice === item.answer, answer: item.answer, explain: item.explain }, 200, cors);
      }

      if (path === "/api/finish" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const payload = await readToken(String(body.roundId || ""));
        if (!payload || !BUILDERS[payload.g]) return json({ error: "expired" }, 410, cors);

        const code = (payload.s >>> 0).toString(36).slice(0, 6).padEnd(6, "0");
        seedRng(payload.s);
        const items = BUILDERS[payload.g](payload.l, payload.v, code).slice(0, 8);
        const choices = Array.isArray(body.choices) ? body.choices : [];
        let score = 0, answered = 0;
        items.forEach((it, idx) => {
          const c = parseInt(choices[idx], 10);
          if (c >= 0) {
            answered++;
            if (c === it.answer) score++;
          }
        });
        const total = items.length;
        const ratio = total ? score / total : 0;
        const stars = ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.35 ? 1 : 0;

        const playerId = body.player || null;
        let playerOut = null;
        if (playerId && /^p_[a-z0-9]{6,24}$/.test(playerId)) {
          const praw = await env.KV.get(`p:${playerId}`);
          if (praw) {
            const p = JSON.parse(praw);
            p.stars = p.stars || {};
            const cur = p.stars[payload.g] || 0;
            p.stars[payload.g] = Math.max(cur, stars);
            p.plays = (p.plays || 0) + 1;
            p.lastSeen = Date.now();
            p.lastGame = payload.g;
            await env.KV.put(`p:${playerId}`, JSON.stringify(p));
            playerOut = { stars: p.stars, plays: p.plays, name: p.child || "" };
          }
        }
        return json({ score, total, answered, stars, player: playerOut }, 200, cors);
      }

      if (path === "/api/register" && request.method === "POST") {
        if (!(await rateLimit(env, "reg:" + ip, 12, 3600))) return json({ error: "rate" }, 429, cors);
        const body = await request.json().catch(() => ({}));
        if (body.consent !== true) return json({ error: "consent" }, 400, cors);
        const phone = normalizePhone(body.phone, String(body.cc || "").replace(/\D/g, ""));
        if (!phone) return json({ error: "phone" }, 400, cors);

        const child = String(body.child || "").trim().slice(0, 40);
        const age = String(body.age || "").slice(0, 12);
        const lang = body.lang === "en" ? "en" : "ar";
        const consentText = String(body.consentText || "").slice(0, 600);

        const existing = await env.KV.get(`ph:${phone}`);
        let playerId = existing;
        if (!playerId) {
          playerId = "p_" + rid(12);
          const player = {
            id: playerId,
            phone,
            child,
            age,
            lang,
            country,
            consent: true,
            consentVersion: CONSENT_VERSION,
            consentText,
            consentAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            stars: {},
            plays: 0
          };
          await env.KV.put(`p:${playerId}`, JSON.stringify(player));
          await env.KV.put(`ph:${phone}`, playerId);
          const stats = JSON.parse((await env.KV.get("stats:global")) || '{"players":0,"rounds":0}');
          stats.players = (stats.players || 0) + 1;
          await env.KV.put("stats:global", JSON.stringify(stats));
        } else {
          const praw = await env.KV.get(`p:${playerId}`);
          if (praw) {
            const p = JSON.parse(praw);
            if (child) p.child = child;
            if (age) p.age = age;
            p.lastSeen = Date.now();
            await env.KV.put(`p:${playerId}`, JSON.stringify(p));
          }
        }

        return json({ player: playerId, returning: Boolean(existing) }, 200, cors);
      }

      if (path === "/api/player" && request.method === "GET") {
        const id = url.searchParams.get("id") || "";
        if (!/^p_[a-z0-9]{6,24}$/.test(id)) return json({ error: "bad" }, 400, cors);
        const praw = await env.KV.get(`p:${id}`);
        if (!praw) return json({ error: "none" }, 404, cors);
        const p = JSON.parse(praw);
        return json({ id: p.id, child: p.child || "", stars: p.stars || {}, plays: p.plays || 0, lang: p.lang }, 200, cors);
      }

      if (path === "/api/admin/login" && request.method === "POST") {
        if (!(await rateLimit(env, "adm:" + ip, 10, 900))) return json({ error: "rate" }, 429, cors);
        const body = await request.json().catch(() => ({}));
        const pass = String(body.pass || "");
        const hash = await sha256(ADMIN_SALT + pass);
        if (String(body.user || "") !== ADMIN_USER || hash !== ADMIN_HASH) {
          return json({ error: "auth" }, 401, cors);
        }
        const token = rid(32);
        await env.KV.put(`as:${token}`, String(Date.now()), { expirationTtl: 60 * 60 * 12 });
        return json({ token }, 200, cors);
      }

      if (path === "/api/admin/list" && request.method === "GET") {
        const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
        const ok = token && (await env.KV.get(`as:${token}`));
        if (!ok) return json({ error: "auth" }, 401, cors);
        const list = await env.KV.list({ prefix: "p:", limit: 1000 });
        const players = [];
        for (const key of list.keys) {
          const raw = await env.KV.get(key.name);
          if (!raw) continue;
          const p = JSON.parse(raw);
          players.push({
            id: p.id, phone: p.phone, child: p.child || "", age: p.age || "", lang: p.lang,
            country: p.country || "", createdAt: p.createdAt, consentAt: p.consentAt,
            plays: p.plays || 0, stars: p.stars || {}
          });
        }
        players.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        const stats = JSON.parse((await env.KV.get("stats:global")) || '{"players":0,"rounds":0}');
        return json({ players, stats }, 200, cors);
      }

      if (path === "/api/admin/export.csv" && request.method === "GET") {
        const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
        const ok = token && (await env.KV.get(`as:${token}`));
        if (!ok) return json({ error: "auth" }, 401, cors);
        const list = await env.KV.list({ prefix: "p:", limit: 1000 });
        const rows = [["phone", "child", "age", "lang", "country", "consentAt", "createdAt", "plays", "stars", "id"]];
        const esc = v => '"' + String(v === undefined || v === null ? "" : v).replace(/"/g, '""') + '"';
        for (const key of list.keys) {
          const raw = await env.KV.get(key.name);
          if (!raw) continue;
          const p = JSON.parse(raw);
          const stars = Object.keys(p.stars || {}).map(k => k + ":" + p.stars[k]).join(" ");
          rows.push(["+" + p.phone, p.child || "", p.age || "", p.lang || "", p.country || "", p.consentAt || "", p.createdAt || "", p.plays || 0, stars, p.id].map(esc));
        }
        const body = "\ufeff" + rows.map(r => r.join(",")).join("\n") + "\n";
        return new Response(body, {
          status: 200,
          headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="quran-heaven-games-registry.csv"', "cache-control": "no-store", ...cors }
        });
      }

      if (path === "/api/admin/backup" && request.method === "GET") {
        const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
        const ok = token && (await env.KV.get(`as:${token}`));
        if (!ok) return json({ error: "auth" }, 401, cors);
        const day = url.searchParams.get("day") || new Date().toISOString().slice(0, 10);
        const raw = await env.KV.get(`bk:${day}`);
        if (!raw) return json({ error: "none" }, 404, cors);
        return new Response(raw, { status: 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...cors } });
      }

      if (path === "/api/health") return json({ ok: true, ts: Date.now() }, 200, cors);

      return json({ error: "not_found" }, 404, cors);
    } catch (err) {
      return json({ error: "server", detail: String(err && err.message || err) }, 500, cors);
    }
  }
};
