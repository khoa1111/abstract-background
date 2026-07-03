# FELIC Backdrop Engine

Generate animated abstract backgrounds for **event LED visuals** — live in the
browser, procedurally, at any resolution. Built to replace the stock-footage
hunt: pick one of hundreds of presets (or describe what you need), tune it to
the brief, and export a video at the exact pixel size of your LED wall.

**Zero dependencies, no build step.** Pure WebGL2 + vanilla ES modules —
open `index.html` from any static server and it runs.

## Quick start

```bash
# any static file server works, e.g.:
python3 -m http.server 8000
# then open http://localhost:8000
```

(Modules require http://, so don't open the file directly from disk.)

## What it does

- **21 procedural shader families** — nebula, starfield, aurora, sky & clouds,
  gradient flow, flowing silk, particle dust, bokeh, fireworks, light rays,
  neon tunnel, retro grid, data streams, liquid marble, wave lines, 3D gyroid,
  kaleidoscope, smoke & ink, floating lanterns, stage beams, plasma.
- **370+ presets in 13 categories**, curated around what Vietnamese event
  production actually uses (see [docs/RESEARCH.md](docs/RESEARCH.md)):
  Luxury & Gala, Festival & Tết, Wedding & Romance, Tech & Corporate,
  Concert & EDM, Universe & Space, Sky & Atmosphere, Nature & Water,
  Liquid & Silk, Gradients, Particles, Light FX, Geometric & 3D.
- **Adjustable factors on every preset** — 3 palette colors, speed, scale,
  density, intensity, direction, plus post FX (brightness, saturation, film
  grain, vignette).
- **Prompt box** — describe a background in English or Vietnamese
  (“gold particles sang trọng gala”, “vũ trụ tím galaxy”, “pháo hoa tết đỏ vàng”)
  and a matching preset is generated locally, offline, instantly.
- **Video export at custom resolutions** — 1920×1080, 3840×2160, 2560×1440,
  vertical 1080×1920, square, LED ultrawide 3840×1080 / 2880×1080, or any
  custom W×H up to 7680px. Duration 1–120 s, 24/25/30/60 fps. Output is WebM
  (VP9) which Resolume/media servers read directly; PNG still export included.
- **Preview aspect switcher + fullscreen** for checking 32:9 LED layouts.

## Project layout

```
index.html        app shell
css/style.css     design system (all tokens in :root — re-skin in one place)
js/engine.js      WebGL2 fullscreen-shader engine
js/shaders.js     the 21 GLSL shader families + shared fragment template
js/presets.js     28 palettes × per-family variants → the preset library
js/prompt.js      EN/VN keyword prompt → preset generator
js/export.js      MediaRecorder video export + PNG snapshot
js/main.js        UI wiring, lazy live thumbnails
docs/RESEARCH.md  research: popular LED/3D-mapping backgrounds in Vietnam
```

## Design system note

The brief asked to follow `stagepreview.felic.studio`. That site was not
reachable from the build environment, so the UI ships with an approximated
dark cinematic studio theme (near-black surfaces, gold accent, tight
uppercase tracking). Every color/font/radius is a CSS custom property at the
top of `css/style.css` — matching it to the real FELIC theme is a
five-minute token edit.

## Notes & limits

- Export renders in **real time** (a 10 s clip takes 10 s). 4K needs a decent
  GPU; if frames drop, export at 1080p→upscale, or lower the fps.
- Browsers can't encode MP4/ProRes; convert when needed:
  `ffmpeg -i clip.webm -c:v libx264 -crf 16 clip.mp4`.
- Clips are not guaranteed seamless loops; most slow presets cut well, and
  crossfading the last second in your media server hides any seam.
- Adding a preset = one line in `js/presets.js` (variant × palettes). Adding a
  family = one GLSL `scene()` function in `js/shaders.js`.
