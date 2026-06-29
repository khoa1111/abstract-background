# Felic BG Studio

Generate on-brand abstract / particle / gradient **video backgrounds** in the
browser — pick a preset, tweak a few sliders, and export a seamless loop at any
resolution (1080p, 1440p, 4K…). Built to replace the stock-footage hunt with
something that's infinite, customizable, and in your brand colors.

![Felic BG Studio](docs/screenshot.png)

## Features

- **6 presets across 4 families** — Aurora & Mesh Gradient (Gradient), Plasma
  Fluid (Fluid), Particle Network & Bokeh Drift (Particles), Topographic
  (Geometric).
- **Live preview** with WebGL shaders + Canvas2D, 60fps.
- **Auto-generated controls** — every preset declares a parameter schema and the
  inspector builds its own UI. Adding a preset is zero UI work.
- **Custom-resolution export** — 720p / 1080p / 1440p / 4K presets + any custom
  W×H, duration, and FPS.
- **Seamless loops** — every animation is a periodic function of a 0→1 phase, so
  the last frame matches the first. Exports are frame-accurate (not real-time
  screen captures).
- **MP4 export via WebCodecs** (H.264) with an automatic **WebM (MediaRecorder)
  fallback** for browsers without WebCodecs.
- **Prompt box** — describe what you want (“slow teal & violet smoke, dark and
  subtle”) and it picks a preset + colors + mood. No API key required.
- **Brand-ready design system** — the entire UI is driven by CSS tokens in
  `styles.css`. Drop in real Felic colors/fonts in one place.

## Run it

No build step. Serve the folder over HTTP (ES modules + WebCodecs need a real
origin, not `file://`):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

or any static server (`npx serve`, `vite preview`, nginx, GitHub Pages, etc.).

> **Browser support:** MP4 export uses the WebCodecs API (Chrome/Edge 94+, recent
> Safari). Other browsers fall back to WebM automatically. The `mp4-muxer`
> dependency is loaded from a CDN at export time.

## How it's built

```
index.html            App shell (header / library / stage / inspector+export)
styles.css            Design system — all tokens live in :root
src/
  main.js             Bootstrap + live preview render loop
  state.js            Tiny store (preset, params, export settings)
  presets/
    registry.js       Preset list + categories + default builder
    aurora.js …       One file per preset (schema + shader or draw())
  render/
    glsl.js           Shared GLSL: simplex noise, fbm, palette()
    shaderRunner.js   WebGL fullscreen-quad runner (uniforms by introspection)
    renderer.js       Unifies shader + canvas2d onto one 2D target canvas
  export/
    exporter.js       WebCodecs→MP4 pipeline + WebM fallback
  ui/                 library / stage / inspector / exportPanel / promptbar
```

The same `renderer` powers both the on-screen preview and the offscreen,
full-resolution export, so **what you see is exactly what you get**.

### Adding a preset

Create `src/presets/myPreset.js` exporting `{ id, name, category, desc, kind,
thumb, params, fragment | draw }`, then add it to `PRESETS` in
`src/presets/registry.js`. The inspector, library, prompt matcher, and export
pipeline pick it up automatically.

### Rebranding to the real Felic design system

Edit the tokens at the top of `styles.css` (`--brand-1/2/3`, surfaces, text,
radii, `--font`). Nothing else needs to change.

## Roadmap

- **Claude-powered prompt box** — replace the keyword matcher in
  `src/ui/promptbar.js` with a Claude call that returns the same typed param
  config (richer language understanding; the rest of the app is unchanged).
- More presets: gradient waves, voronoi cells, light rays/god-rays, grid tunnel,
  film grain/scanline overlays.
- Brand palette presets (saved Felic palettes) + “apply brand” to any preset.
- Export niceties: transparent (alpha) WebM, PNG sequence, HEVC, longer clips via
  a server-side `puppeteer + ffmpeg` worker for 8K/batch.
- Lift the UI into Next.js if/when the prompt box needs a backend.

## License

MIT © 2026 khoa1111
