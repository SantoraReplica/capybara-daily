// Animated SVG figure for each exercise. Colours come from CSS variables (see css/style.css).
import { INHALE, EXHALE } from "./plan.js";

export function ease(x) {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
}

const f1 = (n) => (Math.round(n * 10) / 10).toString();
const ln = (x1, y1, x2, y2, cls, w, dash) =>
  `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" class="${cls}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
const lbl = (x, y, txt, anchor) => `<text x="${x}" y="${y}" class="fig-label" text-anchor="${anchor}">${txt}</text>`;
const head = (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="13" class="fig-head" stroke-width="4"/>`;
const standing = (x) => ln(x, 64, x, 146, "fig-ink", 4) + ln(x, 146, x - 12, 205, "fig-ink", 4) + ln(x, 146, x + 12, 205, "fig-ink", 4) + head(x, 50);

export function figureSVG(s, time, lead) {
  const active = time >= lead;
  const bt = Math.max(0, time - lead);
  const dir = s.dir ?? 1;
  const spr = s.spr ?? 6;
  let m = 0.5 - 0.5 * Math.cos((2 * Math.PI * time) / 6);
  if (s.kind === "reps") {
    if (active) {
      const local = (bt % spr) / spr;
      m = local < 0.5 ? ease(local * 2) : ease((1 - local) * 2);
    } else m = 0;
  }
  const floor = ln(20, 207, 300, 207, "fig-wall", 2);
  let body = "";

  if (s.anim === "pendulum") {
    let hx = 180 + 8 * Math.sin((2 * Math.PI * time) / 4);
    let hy = 168;
    if (s.kind === "timed") {
      const a = ((2 * Math.PI * time) / 3) * dir;
      hx = 180 + 16 * Math.cos(a);
      hy = 168 + 6 * Math.sin(a);
    }
    body = floor + ln(120, 140, 180, 92, "fig-ink", 4) + ln(120, 140, 108, 205, "fig-ink", 4) + ln(120, 140, 136, 205, "fig-ink", 4)
      + ln(180, 92, 160, 150, "fig-faint", 4)
      + `<ellipse cx="180" cy="168" rx="16" ry="6" fill="none" class="fig-faint" stroke-width="1.5" stroke-dasharray="3 4"/>`
      + ln(180, 92, hx, hy, "fig-arm", 7) + `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="5" class="fig-arm-fill"/>`
      + head(198, 72) + lbl(20, 30, "Right arm hangs loose", "start")
      + (s.kind === "timed" ? lbl(180, 196, dir === 1 ? "one direction" : "other direction", "middle") : "");
  } else if (s.anim === "stick") {
    const a = (88 * m * Math.PI) / 180;
    const hx = 140 + 70 * Math.sin(a);
    const hy = 78 + 70 * Math.cos(a);
    body = floor + ln(150, 78, 300, 78, "fig-faint", 1.5, "5 5") + lbl(300, 68, "shoulder height: no higher", "end")
      + standing(140) + ln(140, 78, hx, hy, "fig-arm", 7) + `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="7" class="fig-stick-fill"/>`
      + lbl(20, 30, "Both hands on the stick, left arm leads", "start");
  } else if (s.anim === "rotate") {
    const phi = (40 * m * Math.PI) / 180;
    const rx = 220 + 62 * Math.sin(phi);
    const ry = 134 - 62 * Math.cos(phi);
    const lx = 128 + 30 * Math.sin(phi);
    const ly = 74 - 4 * Math.sin(phi);
    const dx = rx - lx, dy = ry - ly;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const ux = dx / d, uy = dy / d;
    const ex = 220 + 62 * Math.sin((40 * Math.PI) / 180);
    const ey = 134 - 62 * Math.cos((40 * Math.PI) / 180);
    body = lbl(20, 30, "Seen from above", "start")
      + `<path d="M 220 72 A 62 62 0 0 1 ${f1(ex)} ${f1(ey)}" fill="none" class="fig-faint" stroke-width="1.5" stroke-dasharray="3 4"/>`
      + `<ellipse cx="160" cy="136" rx="66" ry="18" fill="none" class="fig-ink" stroke-width="4"/>`
      + ln(100, 134, lx, ly, "fig-ink", 6)
      + ln(lx - 14 * ux, ly - 14 * uy, rx + 16 * ux, ry + 16 * uy, "fig-stick", 6)
      + ln(220, 134, rx, ry, "fig-arm", 7) + `<circle cx="220" cy="134" r="5" class="fig-arm-fill"/>`
      + `<circle cx="160" cy="132" r="17" class="fig-head" stroke-width="4"/>`
      + lbl(300, 52, "forearm turns out", "end") + lbl(300, 180, "right elbow close to your side", "end");
  } else if (s.anim === "wall") {
    const c = time % 13;
    let y = 150;
    if (c < 6) y = 150 - 80 * ease(c / 6);
    else if (c < 7.5) y = 70;
    else if (c < 11.5) y = 70 + 80 * ease((c - 7.5) / 4);
    const moving = c < 6 || (c >= 7.5 && c < 11.5);
    const f = moving ? 3 * Math.sin(2 * Math.PI * time * 2) : 0;
    const hx = 242, sx = 150, sy = 78, L = 62;
    const ddx = hx - sx, ddy = y - sy;
    const dist = Math.min(2 * L - 0.01, Math.sqrt(ddx * ddx + ddy * ddy));
    const base = Math.atan2(ddy, ddx);
    const bend = Math.acos(dist / (2 * L));
    const elx = sx + L * Math.cos(base + bend);
    const ely = sy + L * Math.sin(base + bend);
    body = floor + ln(250, 12, 250, 207, "fig-wall", 3) + ln(20, 78, 250, 78, "fig-faint", 1.5, "5 5") + ln(20, 70, 250, 70, "fig-arm", 1.5, "2 4")
      + lbl(20, 64, "stop: a little above", "start") + lbl(20, 94, "shoulder height", "start")
      + standing(150) + ln(sx, sy, elx, ely, "fig-arm", 7) + ln(elx, ely, hx, y, "fig-arm", 7)
      + ln(hx, y, 248, y - 6 + f, "fig-arm", 3) + ln(hx, y, 248, y + 3 - f, "fig-arm", 3);
  } else if (s.anim === "ball") {
    const ang = active && s.kind === "reps" ? ((2 * Math.PI * bt) / spr) * dir : ((2 * Math.PI * time) / 4) * dir;
    const by = 78 + 7 * Math.sin(ang);
    body = floor + ln(250, 12, 250, 207, "fig-wall", 3) + ln(20, 78, 250, 78, "fig-faint", 1.5, "5 5")
      + lbl(20, 68, "shoulder height, not higher", "start") + standing(150) + ln(150, 78, 226, by, "fig-arm", 7)
      + `<circle cx="238" cy="${f1(by)}" r="11" class="fig-ball-fill"/>`
      + `<circle cx="286" cy="140" r="18" fill="none" class="fig-faint" stroke-width="1.5" stroke-dasharray="3 4"/>`
      + `<circle cx="${f1(286 + 18 * Math.cos(ang))}" cy="${f1(140 + 18 * Math.sin(ang))}" r="6" class="fig-ball-fill"/>`
      + lbl(286, 176, "on the wall", "middle") + lbl(20, 30, "Elbow straight", "start");
  } else {
    let b = 0.15 + 0.15 * Math.sin((2 * Math.PI * time) / 8);
    let phase = "";
    if (s.kind === "breath" && active) {
      const c = bt % (INHALE + EXHALE);
      if (c < INHALE) { b = ease(c / INHALE); phase = "in"; }
      else { b = ease(1 - (c - INHALE) / EXHALE); phase = "out"; }
    }
    const arms = s.anim === "breathArms";
    body = ln(20, 194, 300, 194, "fig-wall", 2) + ln(68, 176, 178, 180, "fig-ink", 4) + ln(178, 180, 220, 136, "fig-ink", 4) + ln(220, 136, 258, 190, "fig-ink", 4)
      + `<ellipse cx="115" cy="170" rx="30" ry="${f1(9 + 7 * b)}" class="fig-soft" stroke-width="2"/>`
      + (arms ? ln(68, 176, 68, 98, "fig-arm", 6) : ln(68, 176, 94, 186, "fig-ink", 4) + ln(94, 186, 112, 160 - 7 * b, "fig-ink", 4))
      + head(46, 172)
      + (arms ? lbl(80, 100, "toward the ceiling, no higher than shoulder width", "start") : lbl(115, 140, "ribs push outward", "middle"))
      + `<circle cx="262" cy="62" r="${f1(14 + 16 * b)}" class="fig-soft" stroke-width="1.5"/>`
      + (phase ? `<text x="262" y="66" class="fig-phase" text-anchor="middle">${phase}</text>` : "");
  }
  return body;
}
