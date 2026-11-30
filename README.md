# Shoulder physio: guided session

A phone-first web app that guides one session of Jory's six collarbone exercises (Body Tune Up, plan of 24 Nov 2026). Press Start and a recorded voice (Kristen, ElevenLabs) reads the safety rules once, then walks through each exercise. Each one has a silent demonstration loop (plus the original animated figure as a fallback), a timer or rep count and its limits. There are Pause, Back, Next, Voice on/off and End session controls, chips to jump to an exercise, and a finish screen.

Static files only: no build step, no backend, no tracking, no network calls besides its own files.

## Run locally

```bash
cd physio-session-app-v2
python3 -m http.server 8080
# open http://localhost:8080
```

Any static server works (`npx serve .` too). It has to be served over http(s), because ES modules and audio do not run from `file://`.

## Deploy on Vercel (static, zero config)

- CLI: `cd physio-session-app-v2 && vercel` (preview), then `vercel --prod`.
- Or import the folder or repo in the Vercel dashboard. Framework preset: Other. No build command, output directory `.`.
- `vercel.json` only sets clean URLs and a one-day cache on `/audio` and `/clips`.
- If the team has Deployment Protection on by default, turn it off for this project so the link opens without a Vercel login.

## File structure

```
index.html          three screens: intro, run, done
css/style.css       all styling; style tokens at the top
js/plan.js          Jory's plan (exercises, reps, limits, safety lines) + clip map and clip lengths
js/app.js           session flow: timing, cues, controls, wake lock, rendering
js/figure.js        SVG animation per exercise (fallback if a loop cannot play)
js/clips.js         Film loop map and iPhone-safe <video> player
js/voice.js         audio engine: one <audio> element, queue, iPhone unlock, device-voice fallback
audio/*.mp3         35 Kristen clips (128 kbps mono), named by key in plan.js
clips/*.mp4         silent demonstration loops (1b, 2, 3, 4 v2, 5a v5, 5b v4, 6, plus 1a = 1b reversed)
favicon.svg
vercel.json
```

## Swapping the style

The current look is a placeholder (dark, cinematic, one warm accent). To restyle, edit the CSS variables in the `:root` block at the top of `css/style.css`:

- `--bg`, `--surface`, `--line`: ground, figure panel and hairlines
- `--text`, `--text-2`, `--text-3`: type colours
- `--accent`, `--accent-ink`: the single accent and the text on it
- `--fig-*`: figure colours (arm, stick, ball, wall, breath glow)
- `--font`, `--font-display`, `--track-wide`: type. Jost and Cormorant Garamond are named but not bundled. Add `@font-face` files or a font link to use them; otherwise system fonts stand in.
- `--fade`, `--ease`: motion (0.6 s fades)

The layout uses only these tokens, so a new palette or type pass does not touch the JS.

## Content rules

- `js/plan.js` is Jory's plan. Do not add, remove or change exercises, reps or limits without Jory.
- Every spoken line has a recorded clip. If a line is changed, re-record the clip with the same key, or the app falls back to the device voice for that line.

## Behaviour notes

- **Sound on iPhone:** the first clip plays inside the Start tap, which unlocks audio for the session. If nothing is heard, check the volume, the silent switch and Focus mode. The intro screen says this.
- **Demonstration loops:** the figure panel plays a muted, looping, `playsinline` video for the current step. The loops are also unlocked inside the Start tap. The other pendulum direction uses a pre-rendered reverse of 1b (CSS cannot reverse playback). If a loop cannot play, the original SVG figure is shown instead.
- **Fallback:** if a clip cannot play, the app switches to the browser's speech voice and shows a note.
- **Screen:** the app keeps the screen awake with the Wake Lock API where the browser supports it.
- **Timing:** each step's lead-in is timed to its clip length, so counting starts after the instruction ends.
- **Pace:** Jory gave no pace, so the app uses about 6 s per stick rep, 2 s per ball circle, and breaths of 4 s in and 6 s out. These are set in `js/plan.js` (`spr`) and at the top of the file (`INHALE`, `EXHALE`).
