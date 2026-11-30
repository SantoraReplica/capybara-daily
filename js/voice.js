// Voice engine: plays Kristen's recorded clips from /audio, in order, through one <audio> element.
// The element is unlocked by the Start tap (needed on iPhone Safari). If a clip cannot play,
// it falls back to the device's speech voice so the session still talks.
import { SAY_CLIP } from "./plan.js";

const AUDIO_DIR = "audio/";

export function createVoice() {
  const audioOk = typeof Audio !== "undefined";
  const speechOk = typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
  const urls = {};
  let el = null;
  let queue = [];
  let playing = false;
  let clipsOk = audioOk;
  let muted = false;
  let fallbackVoice = null;
  let onFallback = () => {};

  if (speechOk) {
    const pick = () => {
      const en = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
      fallbackVoice = en.find((v) => /samantha|serena|karen|moira|libby|sonia|female/i.test(v.name)) ?? en.find((v) => /en-us/i.test(v.lang)) ?? en[0] ?? null;
    };
    pick();
    window.speechSynthesis.addEventListener?.("voiceschanged", pick);
  }

  // Warm the cache: fetch every clip once into memory so cues start instantly and work offline after load.
  function preload(keys) {
    if (!audioOk || typeof fetch === "undefined") return;
    keys.forEach((k) => {
      fetch(AUDIO_DIR + k + ".mp3")
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then((b) => { urls[k] = URL.createObjectURL(b); })
        .catch(() => undefined);
    });
  }
  const urlFor = (k) => urls[k] || AUDIO_DIR + k + ".mp3";

  function synth(text, interrupt) {
    if (!speechOk || muted || !text) return;
    try {
      const ss = window.speechSynthesis;
      if (interrupt) ss.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (fallbackVoice) { u.voice = fallbackVoice; u.lang = fallbackVoice.lang; } else u.lang = "en-US";
      u.rate = 0.9;
      ss.speak(u);
    } catch (err) { void err; }
  }

  function clipsFailed(rest) {
    clipsOk = false;
    playing = false;
    queue = [];
    onFallback();
    const txt = rest.map((c) => c.text).join(" ").trim();
    if (txt) synth(txt, false);
  }

  function playNext() {
    const c = queue.shift();
    if (!el || !c) { playing = false; return; }
    playing = true;
    try {
      el.src = urlFor(c.k);
      const p = el.play();
      if (p && p.catch) p.catch((err) => {
        if (err && err.name === "AbortError") return;
        clipsFailed([c, ...queue]);
      });
    } catch (err) {
      clipsFailed([c, ...queue]);
    }
  }

  function ensureEl() {
    if (!audioOk) return null;
    if (!el) {
      el = new Audio();
      el.preload = "auto";
      el.setAttribute("playsinline", "");
      el.addEventListener("ended", playNext);
      el.addEventListener("error", () => { if (playing) clipsFailed(queue); });
    }
    return el;
  }

  function stop() {
    queue = [];
    playing = false;
    try { if (el) el.pause(); } catch (err) { void err; }
    if (speechOk) { try { window.speechSynthesis.cancel(); } catch (err) { void err; } }
  }

  // items: [{ k, text }]. interrupt cuts off whatever is playing.
  function say(items, interrupt) {
    if (muted) return;
    const list = items.filter((c) => c.text);
    if (!list.length) return;
    const e = clipsOk ? ensureEl() : null;
    if (e && list.every((c) => !!c.k)) {
      if (interrupt) stop();
      queue.push(...list);
      if (!playing) playNext();
      return;
    }
    synth(list.map((c) => c.text).join(""), interrupt);
  }
  const speak = (text, interrupt) => say([{ k: SAY_CLIP[text] ?? "", text }], interrupt);

  return {
    available: audioOk || speechOk,
    preload,
    // Call inside the Start tap so iPhone Safari allows sound for the rest of the session.
    unlock() { ensureEl(); },
    say,
    speak,
    stop,
    setMuted(m) { muted = m; if (m) stop(); },
    get muted() { return muted; },
    get usingClips() { return clipsOk; },
    set onFallback(fn) { onFallback = fn; },
  };
}
