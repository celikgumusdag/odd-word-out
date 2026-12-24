const DEFAULTS = "Banana|Apple,Coffee|Tea,Beach|Desert,Cat|Dog,Pizza|Burger,Guitar|Violin,Train|Tram,Moon|Sun,Doctor|Nurse,Library|Bookshop,Shark|Dolphin,Soccer|Rugby,Pancake|Waffle,Airplane|Helicopter,Ice cream|Frozen yogurt,Castle|Palace,Bicycle|Scooter,Lion|Tiger,Movie theater|Theater,Snow|Rain,Fork|Spoon,Pirate|Viking,Vampire|Zombie,Lemon|Lime,Sofa|Bed,Camping|Picnic,Butterfly|Moth,Wedding|Birthday party,Piano|Organ,Subway|Bus"
  .split(",").map(s => { const [correct, incorrect] = s.split("|"); return { correct, incorrect }; });

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const valid = p => p && typeof p.correct === "string" && typeof p.incorrect === "string" && p.correct.trim() && p.incorrect.trim() && p.correct.trim().toLowerCase() !== p.incorrect.trim().toLowerCase();
const clean = p => ({ correct: p.correct.trim(), incorrect: p.incorrect.trim() });
const key = p => (p.correct + "|" + p.incorrect).toLowerCase();

const saved = load("oww-bank", null);
let bank = Array.isArray(saved) ? saved.filter(valid).map(clean) : [...DEFAULTS];
let count = 4, round = null, screen = "", tick = null, installEvent = null;
let recent = load("oww-recent", []);
if (!Array.isArray(recent)) recent = [];

const app = document.getElementById("app"), dlg = document.getElementById("bank");
const h = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
const btn = (text, onclick, className = "") => h("button", { type: "button", textContent: text, onclick, className });
const text = (tag, t, className = "") => h(tag, { textContent: t, className });
// Brief lock so a double tap can't skip through someone's word
const locked = b => { b.disabled = true; setTimeout(() => b.disabled = false, 600); return b; };
// Two taps for anything destructive
const armed = (label, fn, className = "danger") => {
  let ready = false;
  const b = btn(label, () => {
    if (ready) return fn();
    ready = true; b.textContent = "Tap to confirm";
    setTimeout(() => { ready = false; b.textContent = label; }, 2500);
  }, className);
  return b;
};
const rand = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
function show(name, ...nodes) {
  clearInterval(tick); screen = name;
  app.replaceChildren(...nodes.filter(Boolean)); scrollTo(0, 0);
}

function setup() {
  round = null;
  const step = d => { count = Math.min(20, Math.max(3, count + d)); setup(); };
  const minus = btn("−", () => step(-1)), plus = btn("+", () => step(1));
  minus.disabled = count <= 3; plus.disabled = count >= 20;
  minus.ariaLabel = "Fewer players"; plus.ariaLabel = "More players";
  show("setup",
    h("header", {}, text("h1", "Odd Word Out"),
      h("p", { className: "intro" }, "Everyone gets a secret word.", h("br"), "One person’s is different. Talk, vote and find them.")),
    h("div", { className: "card" }, text("h2", "How many players?"), text("div", count, "big"),
      h("div", { className: "row step", style: "width:100%;justify-content:center" }, minus, plus)),
    !bank.length && text("p", "Your word bank is empty. Add a word to start."),
    Object.assign(btn("Start round", start, "main"), { disabled: !bank.length }),
    btn("Manage word bank", () => { renderBank(); dlg.showModal(); dlg.scrollTop = 0; }, "alt"),
    installEvent && btn("Install app", async () => {
      const ev = installEvent; installEvent = null;
      ev.prompt(); await ev.userChoice; setup();
    }));
}

function start() {
  const keep = Math.min(10, bank.length - 1);
  const blocked = new Set(keep ? recent.slice(-keep) : []);
  let pool = bank.filter(p => !blocked.has(key(p)));
  if (!pool.length) pool = bank;
  const pair = pool[rand(pool.length)];
  recent = [...recent, key(pair)].slice(-10); store("oww-recent", recent);
  round = { pair, imposter: rand(count), i: 0 };
  handoff();
}

function handoff() {
  const n = round.i + 1;
  show("handoff",
    text("p", `Player ${n} of ${count}`),
    h("div", { className: "card back" }, text("h2", `Pass the phone to Player ${n}`), text("p", "Make sure nobody else can see the screen.")),
    locked(btn("Reveal my word", reveal, "main")),
    holdToCancel());
}

// Cancels only after a 10 second press, so a stray tap can't end the round
function holdToCancel() {
  const label = "Cancel Round";
  const b = btn(label, null, "stop");
  let holding = false;
  const release = () => {
    if (!holding) return;
    holding = false; clearInterval(tick); b.textContent = label; b.style.backgroundSize = "0 100%";
  };
  const press = () => {
    if (holding) return;
    holding = true;
    const end = Date.now() + 10000;
    const step = () => {
      const ms = end - Date.now();
      if (ms <= 0) return setup();
      b.textContent = `Cancelling.. ${Math.ceil(ms / 1000)}`;
      b.style.backgroundSize = `${100 - ms / 100}% 100%`;
    };
    step(); tick = setInterval(step, 100);
  };
  b.onpointerdown = e => { if (e.button === 0) press(); };
  b.onpointerup = b.onpointerleave = b.onpointercancel = b.onblur = release;
  b.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) press(); } };
  b.onkeyup = release;
  b.oncontextmenu = e => e.preventDefault();
  return b;
}

function reveal() {
  const word = round.i === round.imposter ? round.pair.incorrect : round.pair.correct;
  show("reveal",
    text("p", `Player ${round.i + 1}, your word is`),
    h("div", { className: "card face" }, text("div", word, "word")),
    locked(btn("Next", () => { round.i++; round.i < count ? handoff() : discuss(); }, "main")));
}

let ac, tock = false;
function unlockAudio() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback";
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
  } catch {}
}
function tone(freq, at, dur, type = "square", vol = .2, endFreq = freq) {
  if (!ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
function tickSound(urgent) {
  tock = !tock;
  const f = (tock ? 1100 : 800) * (urgent ? 1.5 : 1);
  tone(f, 0, .06, "square", urgent ? .35 : .2);
  if (urgent) tone(f, .5, .06, "square", .25);
}
// Boom, siren, then a closing gong
function timeUpSound() {
  tone(180, 0, 1, "sawtooth", .5, 30);
  for (let i = 0; i < 6; i++) tone(i % 2 ? 700 : 1050, .2 + i * .22, .2, "square", .25);
  tone(220, 1.6, 1.8, "triangle", .6, 110);
}

function discuss() {
  let total = 180, left = total, end = 0;
  const time = text("div", "", "big");
  const fmt = () => (time.className = left <= 10 ? "big urgent" : "big", time.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`);
  const go = btn("Start timer", () => {
    if (end) { stop(); go.textContent = "Resume timer"; return; }
    if (!left) left = total;
    end = Date.now() + left * 1000; go.textContent = "Pause timer"; fmt();
    unlockAudio(); tickSound(left <= 10);
    tick = setInterval(() => {
      const now = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      if (now === left) return;
      left = now; fmt();
      if (left) return tickSound(left <= 10);
      stop(); timeUpSound(); go.textContent = "Restart timer";
      time.textContent = "Time’s up!"; time.className = "big urgent boom";
      navigator.vibrate?.([300, 150, 300, 150, 600]);
    }, 100);
  });
  const stop = () => { clearInterval(tick); end = 0; };
  const chips = [1, 3, 5].map(m => btn(`${m} min`, () => {
    stop(); total = left = m * 60; go.textContent = "Start timer"; fmt();
    chips.forEach(c => c.className = ""); chips[[1, 3, 5].indexOf(m)].className = "on";
  }, m === 3 ? "on" : ""));
  fmt();
  show("discuss",
    text("h2", "Discuss and vote"),
    text("p", "Take turns giving one clue about your word without saying it. Then everyone points at a suspect."),
    h("div", { className: "card" }, time, h("div", { className: "row", style: "width:100%" }, ...chips)),
    go,
    locked(btn("Reveal imposter", result, "main")));
}

function result() {
  show("result",
    text("p", "The imposter was"),
    h("div", { className: "card face" }, text("div", `Player ${round.imposter + 1}`, "word"),
      text("p", "Their word"), text("h2", round.pair.incorrect),
      text("p", "Everyone else’s word"), text("h2", round.pair.correct)),
    locked(btn("Play again", start, "main")),
    btn("Change player count", setup));
  app.querySelectorAll(".face p").forEach(p => p.style.color = "var(--on)");
}

// Hide the word if the phone is locked or the app is switched away
document.addEventListener("visibilitychange", () => { if (document.hidden && (screen === "reveal" || screen === "handoff")) handoff(); });

// Swipe right to delete, left to edit
function swipe(li, card, onRight, onLeft) {
  let x = null, y = 0, dx = 0, on = false;
  const reset = () => { x = null; on = false; dx = 0; card.style.transform = ""; li.className = ""; };
  card.onpointerdown = e => { if (!e.target.closest("button")) { x = e.clientX; y = e.clientY; } };
  card.onpointermove = e => {
    if (x === null) return;
    const mx = e.clientX - x;
    if (!on) {
      if (Math.abs(mx) < 10) return;
      if (Math.abs(mx) < Math.abs(e.clientY - y)) return reset();
      on = true; card.setPointerCapture(e.pointerId);
    }
    dx = mx; card.style.transform = `translateX(${dx}px)`; li.className = dx > 0 ? "del" : "ed";
  };
  card.onpointerup = () => { const d = dx; reset(); if (d > 90) onRight(); else if (d < -90) onLeft(); };
  card.onpointercancel = reset;
}

function renderBank(editing = -1, message = "", undo) {
  const commit = (next, msg, undoFn) => {
    bank = next;
    const y = dlg.scrollTop;
    renderBank(-1, store("oww-bank", bank) ? msg : "Changed for now, but this browser couldn’t save it.", undoFn);
    dlg.scrollTop = y;
  };
  const removeWith = (next, msg) => { const before = bank; commit(next, msg, () => commit(before, "Restored.")); };
  const remove = i => removeWith(bank.filter((_, j) => j !== i), `“${bank[i].correct}” deleted.`);
  const edit = i => { renderBank(i); dlg.scrollTop = 0; };
  const old = bank[editing];
  const a = h("input", { placeholder: "Correct word (most players)", value: old?.correct || "", ariaLabel: "Correct word" });
  const b = h("input", { placeholder: "Imposter word", value: old?.incorrect || "", ariaLabel: "Imposter word" });
  const status = text("p", message); status.role = "status";
  if (undo) status.append(btn("Undo", undo));
  const save = () => {
    const p = { correct: a.value, incorrect: b.value };
    if (!valid(p)) { status.textContent = "Enter two different words."; return false; }
    const next = [...bank];
    old ? next[editing] = clean(p) : next.unshift(clean(p));
    commit(next, old ? "Changes saved." : "Word added.");
    return true;
  };
  // Saves anything still typed in the boxes before closing
  const done = () => {
    const pending = old ? a.value !== old.correct || b.value !== old.incorrect : a.value.trim() || b.value.trim();
    if (!pending || save()) dlg.close();
  };
  const list = h("ul", {}, ...bank.map((p, i) => {
    const card = h("div", {}, h("span", {}, text("b", p.correct), text("small", "Imposter: " + p.incorrect)),
      btn("Edit", () => edit(i)), armed("Delete", () => remove(i)));
    const li = h("li", {}, card);
    swipe(li, card, () => remove(i), () => edit(i));
    return li;
  }));
  const delAll = armed("Delete all", () => commit([], ""));
  delAll.disabled = !bank.length;
  dlg.replaceChildren(...[
    text("h2", `Word bank (${bank.length})`), a, b,
    btn(old ? "Save changes" : "Add word", save, "main"),
    old && btn("Cancel edit", () => renderBank()),
    list,
    h("div", { className: "foot" }, status,
      h("div", { className: "row" }, delAll, armed("Reset to defaults", () => commit([...DEFAULTS], ""), "")),
      btn("✓ Save and go back", done, "main"))
  ].filter(Boolean));
}
dlg.onclose = setup;

// The version lives in README.md; this constant covers offline and file:// use
const VERSION = "1.3.1";
const ver = document.getElementById("ver"), splash = document.getElementById("splash");
ver.textContent = "v" + VERSION;
fetch("README.md", { cache: "no-store" }).then(r => r.ok ? r.text() : "").then(t => {
  const m = t.match(/^Version: (\d+\.\d+\.\d+)/m);
  if (m) ver.textContent = "v" + m[1];
}).catch(() => {});
setTimeout(() => { splash.classList.add("out"); setTimeout(() => splash.remove(), 400); }, 2500);

setup();

// PWA extras: each one is skipped quietly where unsupported
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
addEventListener("beforeinstallprompt", e => {
  e.preventDefault(); installEvent = e;
  if (screen === "setup" && !dlg.open) setup();
});
const net = document.getElementById("net"), syncNet = () => net.hidden = navigator.onLine;
addEventListener("online", syncNet); addEventListener("offline", syncNet); syncNet();
