import { PLAN, RULES, SAFETY_SAY, DONE_SAY, INHALE, EXHALE, SAY_CLIP, CLIP_SECS } from "./plan.js";
import { figureSVG } from "./figure.js";
import { createVoice } from "./voice.js";
import { createClips } from "./clips.js";

// ---------- timing ----------
function speechSecs(text) {
  const k = SAY_CLIP[text];
  if (k && CLIP_SECS[k]) return CLIP_SECS[k];
  return text.split(/\s+/).filter(Boolean).length / 2.3 + 1;
}
function segLead(s) {
  if (s.kind === "reps" || s.kind === "breath") return Math.max(2, speechSecs(s.say) + 0.5);
  return 0;
}
function segDuration(s) {
  const lead = segLead(s);
  if (s.kind === "setup") return Math.max(8, speechSecs(s.say) + 3);
  if (s.kind === "timed") return s.seconds ?? 30;
  if (s.kind === "reps") return lead + (s.reps ?? 8) * (s.spr ?? 6);
  if (s.kind === "breath") return lead + (s.cycles ?? 6) * (INHALE + EXHALE);
  return Infinity;
}
function fmt(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ---------- state ----------
const voice = createVoice();
voice.preload(Object.keys(CLIP_SECS));
const st = { screen: "intro", ex: 0, seg: 0, t: 0, paused: false, lastKey: -1, bonus: 0 };
let wake = null;
let raf = 0;

const $ = (id) => document.getElementById(id);
const screens = { intro: $("screen-intro"), run: $("screen-run"), done: $("screen-done") };
const clips = createClips($("figure-wrap"));

function show(name) {
  st.screen = name;
  Object.entries(screens).forEach(([k, el]) => {
    if (k === name) { el.hidden = false; requestAnimationFrame(() => el.classList.add("is-visible")); }
    else { el.classList.remove("is-visible"); el.hidden = true; }
  });
  window.scrollTo(0, 0);
}

// ---------- wake lock ----------
async function requestWake() {
  try { if ("wakeLock" in navigator) wake = await navigator.wakeLock.request("screen"); } catch (err) { wake = null; }
}
function releaseWake() {
  try { if (wake) wake.release(); } catch (err) { void err; }
  wake = null;
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && st.screen === "run" && !wake) requestWake();
});

// ---------- flow ----------
function goTo(ex, seg, interrupt, prefix) {
  st.ex = ex; st.seg = seg; st.t = 0; st.lastKey = -1;
  const text = PLAN[ex].segs[seg].say;
  if (prefix) {
    voice.say([{ k: SAY_CLIP[prefix] ?? "", text: prefix }, { k: SAY_CLIP[text] ?? "", text }], interrupt);
    st.bonus = voice.muted ? 0 : speechSecs(prefix);
  } else {
    st.bonus = 0;
    voice.speak(text, interrupt);
  }
  renderStep();
}
function finish(interrupt) {
  cancelAnimationFrame(raf);
  releaseWake();
  clips.stop();
  show("done");
  voice.speak(DONE_SAY, interrupt);
}
function advance(auto) {
  const { ex, seg } = st;
  if (seg + 1 < PLAN[ex].segs.length) goTo(ex, seg + 1, !auto, "");
  else if (ex + 1 < PLAN.length) goTo(ex + 1, 0, !auto, auto ? "Good. Next: " : "");
  else finish(!auto);
}
function back() {
  const { ex, seg } = st;
  if (st.t > 3) goTo(ex, seg, true, "");
  else if (seg > 0) goTo(ex, seg - 1, true, "");
  else if (ex > 0) goTo(ex - 1, 0, true, "");
  else goTo(0, 0, true, "");
}
function cues(s, time) {
  const lead = segLead(s);
  if (s.kind === "reps") {
    if (time < lead) return;
    const n = s.reps ?? 8;
    const rep = Math.min(n, Math.floor((time - lead) / (s.spr ?? 6)) + 1);
    if (rep !== st.lastKey) {
      st.lastKey = rep;
      let say = "";
      if (s.minReps) {
        if (rep === s.minReps) say = `${rep}. Up to ${n - s.minReps} more, if it feels comfortable.`;
        else if (rep % 5 === 0) say = String(rep);
      } else say = rep === n ? `${rep}. Last one.` : String(rep);
      voice.speak(say, false);
    }
  } else if (s.kind === "breath") {
    if (time < lead) return;
    const bt = time - lead;
    const cyc = Math.floor(bt / (INHALE + EXHALE));
    const inhale = bt % (INHALE + EXHALE) < INHALE;
    const key = cyc * 2 + (inhale ? 0 : 1);
    if (key !== st.lastKey && cyc < (s.cycles ?? 6)) {
      st.lastKey = key;
      voice.speak(cyc < 2 ? (inhale ? "Breathe in" : "And out") : (inhale ? "In" : "Out"), false);
    }
  } else if (s.kind === "timed") {
    if ((s.seconds ?? 30) - time <= 10 && st.lastKey !== 10) {
      st.lastKey = 10;
      voice.speak("Ten seconds.", false);
    }
  }
}
function loop() {
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (st.screen !== "run") return;
    if (!st.paused) {
      st.t += dt;
      const s = PLAN[st.ex].segs[st.seg];
      cues(s, st.t);
      if (st.t >= segDuration(s) + st.bonus) advance(true);
    }
    if (st.screen === "run") { renderFrame(); raf = requestAnimationFrame(tick); }
  };
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(tick);
}
function start() {
  st.paused = false;
  voice.unlock();
  clips.unlock();
  show("run");
  requestWake();
  voice.speak(SAFETY_SAY, true); // first play happens inside the tap: unlocks sound on iPhone
  goTo(0, 0, false, "");
  st.bonus = voice.available && !voice.muted ? speechSecs(SAFETY_SAY) + 0.5 : 0;
  renderPause();
  loop();
}
function togglePause() {
  st.paused = !st.paused;
  if (st.paused) voice.stop();
  else voice.speak("Carry on.", true);
  clips.setPaused(st.paused);
  renderPause();
}
function toggleMute() {
  voice.setMuted(!voice.muted);
  document.querySelectorAll("[data-action=mute]").forEach((b) => {
    b.textContent = voice.muted ? "Voice off" : "Voice on";
    b.setAttribute("aria-pressed", String(voice.muted));
  });
}
function endSession() {
  voice.stop();
  clips.stop();
  cancelAnimationFrame(raf);
  releaseWake();
  show("intro");
}

// ---------- render ----------
function fadeIn(el) {
  el.classList.remove("fade");
  void el.offsetWidth;
  el.classList.add("fade");
}
function renderChips() {
  const wrap = $("chips");
  wrap.innerHTML = "";
  PLAN.forEach((e, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = `${i + 1} ${e.short}`;
    b.addEventListener("click", () => goTo(i, 0, true, ""));
    wrap.appendChild(b);
  });
}
function renderStep() {
  const ex = PLAN[st.ex];
  const s = ex.segs[st.seg];
  $("run-meta").textContent = `Exercise ${st.ex + 1} of ${PLAN.length}  ·  Step ${st.seg + 1} of ${ex.segs.length}`;
  $("run-name").textContent = ex.name;
  $("run-dose").textContent = `${ex.dose}  ·  ${ex.freq}`;
  $("run-label").textContent = s.label;
  $("run-say").textContent = s.say;
  $("run-keep").textContent = ex.keep;
  $("btn-next").textContent = st.ex === PLAN.length - 1 && st.seg === ex.segs.length - 1 ? "Finish" : "Next";
  document.querySelectorAll(".chip").forEach((c, i) => {
    c.classList.toggle("is-current", i === st.ex);
    c.classList.toggle("is-past", i < st.ex);
  });
  [$("run-text"), $("figure-wrap")].forEach(fadeIn);
  $("figure").setAttribute("aria-label", s.label);
  clips.show(s);
  if (st.paused) clips.setPaused(true);
  renderFrame();
}
function renderPause() {
  $("btn-pause").textContent = st.paused ? "Resume" : "Pause";
  $("btn-pause").setAttribute("aria-pressed", String(st.paused));
  document.body.classList.toggle("is-paused", st.paused);
}
function renderFrame() {
  const s = PLAN[st.ex].segs[st.seg];
  const t = st.t;
  const lead = segLead(s);
  const dur = segDuration(s) + st.bonus;
  $("figure").innerHTML = figureSVG(s, t, lead);
  let big = "", sub = "";
  if (s.kind === "setup") { big = "Get set"; sub = `Starting in ${Math.max(0, Math.ceil(dur - t))} s, or tap Next`; }
  else if (s.kind === "timed") { big = fmt(dur - t); sub = "remaining"; }
  else if (s.kind === "open") { big = "Your pace"; sub = "Tap Next when you are done"; }
  else if (s.kind === "reps") {
    if (t < lead) { big = "Get ready"; sub = s.minReps ? `${s.minReps}–${s.reps} circles` : `${s.reps} reps`; }
    else {
      const rep = Math.min(s.reps ?? 8, Math.floor((t - lead) / (s.spr ?? 6)) + 1);
      big = String(rep);
      sub = s.minReps ? `of ${s.minReps}–${s.reps} circles. Tap Next after ${s.minReps} if you have had enough` : `of ${s.reps} reps`;
    }
  } else {
    if (t < lead) { big = "Get ready"; sub = `${s.cycles} slow breaths`; }
    else {
      const bt = t - lead;
      const cyc = Math.min(s.cycles ?? 6, Math.floor(bt / (INHALE + EXHALE)) + 1);
      big = bt % (INHALE + EXHALE) < INHALE ? "Breathe in" : "Breathe out";
      sub = `Breath ${cyc} of ${s.cycles}`;
    }
  }
  const bigEl = $("run-big");
  if (bigEl.textContent !== big) bigEl.textContent = big;
  const subText = st.paused ? "Paused" : sub;
  if ($("run-sub").textContent !== subText) $("run-sub").textContent = subText;
  const bar = $("progress");
  if (Number.isFinite(dur)) { bar.hidden = false; $("progress-fill").style.transform = `scaleX(${Math.min(1, t / dur)})`; }
  else bar.hidden = true;
}
function weekSinceAccident() {
  // Week 1 starts on the accident date, 5 Nov 2026 (Asia/Bangkok).
  const start = Date.UTC(2026, 10, 5);
  const days = Math.floor((Date.now() - start) / 86400000);
  return Math.min(12, Math.max(1, Math.floor(days / 7) + 1));
}
function renderIntro() {
  let sum = speechSecs(SAFETY_SAY);
  PLAN.forEach((e) => e.segs.forEach((s) => { sum += s.kind === "open" ? 60 : segDuration(s); }));
  $("intro-meta").textContent = `Right collarbone  ·  Week ${weekSinceAccident()} of about 12  ·  6 exercises  ·  About ${Math.round(sum / 60)} min`;
  $("rules").innerHTML = RULES.map((r, i) => `<li><span class="rule-n">${i + 1}</span><span>${r}</span></li>`).join("");
  $("plan-list").innerHTML = PLAN.map((e) => `<li><span class="plan-dose">${e.dose}</span><span class="plan-name">${e.name}</span><span class="plan-how">${e.how} ${e.freq}.</span></li>`).join("");
  $("done-list").innerHTML = PLAN.map((e) => `<li><span class="plan-name">${e.name}</span><span class="plan-how">${e.dose}  ·  ${e.freq}</span></li>`).join("");
  if (!voice.available) {
    $("voice-note").textContent = "Voice is not available in this browser, so the session runs on on-screen text and timers.";
    document.querySelectorAll("[data-action=mute]").forEach((b) => { b.hidden = true; });
  }
}

// ---------- wire up ----------
voice.onFallback = () => { const n = $("fallback-note"); if (n) n.hidden = false; };
renderIntro();
renderChips();
$("btn-start").addEventListener("click", start);
$("btn-back").addEventListener("click", back);
$("btn-pause").addEventListener("click", togglePause);
$("btn-next").addEventListener("click", () => advance(false));
$("btn-end").addEventListener("click", endSession);
$("btn-restart").addEventListener("click", endSession);
document.querySelectorAll("[data-action=mute]").forEach((b) => b.addEventListener("click", toggleMute));
show("intro");
window.__physioReady = true;
