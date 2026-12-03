// Silent Film loops for each exercise. One <video> per file, all muted / playsinline / loop.
// Unlock them inside the Start tap (same gesture as the voice) so iPhone Safari will play them.
// 1a is a pre-rendered reverse of 1b: CSS cannot reverse playback, and a negative playbackRate is unreliable on iPhone.

const DIR = "clips/";

export const VIDEO_FILES = {
  pendulumCw: "01a-pendulum-cw.mp4",       // 1b reversed (clockwise)
  pendulumCcw: "01b-pendulum-ccw.mp4",
  stick: "02-stick-raise.mp4",
  rotate: "03-stick-external-rotation.mp4",
  wall: "04-wall-spider-walk-v2.mp4",
  ballCw: "05a-ball-circles-cw-v5.mp4",
  ballCcw: "05b-ball-circles-ccw-v4.mp4",
  breath: "06-rib-breathing.mp4",
};

export function clipKey(seg) {
  const anim = seg.anim;
  const dir = seg.dir ?? 1;
  if (anim === "pendulum") return dir === -1 ? "pendulumCw" : "pendulumCcw";
  if (anim === "stick") return "stick";
  if (anim === "rotate") return "rotate";
  if (anim === "wall") return "wall";
  if (anim === "ball") return dir === -1 ? "ballCcw" : "ballCw";
  return "breath";
}

export function createClips(box) {
  const wrap = box.closest(".figure-wrap") || box;
  const host = wrap.querySelector("#clips") || box;
  const els = {};
  let current = null;
  let unlocked = false;
  let failed = false;

  function make(key, file) {
    const v = document.createElement("video");
    v.className = "clip";
    v.setAttribute("data-clip", key);
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.autoplay = true;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("loop", "");
    v.setAttribute("autoplay", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.setAttribute("preload", "auto");
    v.setAttribute("aria-hidden", "true");
    v.src = DIR + file;
    v.addEventListener("error", () => {
      if (current === key) showFallback();
    });
    host.appendChild(v);
    els[key] = v;
  }

  Object.entries(VIDEO_FILES).forEach(([k, f]) => make(k, f));

  function showFallback() {
    failed = true;
    wrap.classList.remove("has-video");
    Object.values(els).forEach((v) => {
      v.classList.remove("is-on");
      try { v.pause(); } catch (err) { void err; }
    });
    current = null;
  }

  function playEl(v) {
    v.muted = true;
    const p = v.play();
    if (p && p.catch) p.catch(() => undefined);
  }

  // Call from the Start click, after voice.unlock().
  function unlock() {
    unlocked = true;
    Object.values(els).forEach(playEl);
  }

  function hideVideo() {
    wrap.classList.remove("has-video");
    Object.values(els).forEach((v) => {
      v.classList.remove("is-on");
      v.setAttribute("aria-hidden", "true");
      try { v.pause(); } catch (err) { void err; }
    });
    current = null;
  }

  function show(seg) {
    if (failed) return;
    // Don't show the hands-on-ribs loop during the optional arms step.
    if (seg.anim === "breathArms") { hideVideo(); return; }
    const key = clipKey(seg);
    const next = els[key];
    if (!next) { showFallback(); return; }
    wrap.classList.add("has-video");
    Object.entries(els).forEach(([k, v]) => {
      const on = k === key;
      v.classList.toggle("is-on", on);
      v.setAttribute("aria-hidden", on ? "false" : "true");
      if (on) playEl(v);
      else try { v.pause(); } catch (err) { void err; }
    });
    current = key;
  }

  function setPaused(paused) {
    if (failed || !current) return;
    const v = els[current];
    if (!v) return;
    if (paused) try { v.pause(); } catch (err) { void err; }
    else playEl(v);
  }

  function stop() {
    Object.values(els).forEach((v) => {
      v.classList.remove("is-on");
      try { v.pause(); } catch (err) { void err; }
    });
    current = null;
    wrap.classList.remove("has-video");
  }

  return { unlock, show, setPaused, stop, get unlocked() { return unlocked; } };
}
