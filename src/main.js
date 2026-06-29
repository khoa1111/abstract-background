// App bootstrap: build UI, then drive the live preview render loop.
import { state, currentPreset } from './state.js';
import { createRenderer } from './render/renderer.js';
import { initLibrary } from './ui/library.js';
import { initStage } from './ui/stage.js';
import { initInspector } from './ui/inspector.js';
import { initExportPanel } from './ui/exportPanel.js';
import { initPromptBar } from './ui/promptbar.js';

initLibrary();
initStage();
initInspector();
initExportPanel();
initPromptBar();

const canvas = document.getElementById('preview');
const statusEl = document.getElementById('status');
const renderer = createRenderer();

let start = performance.now();
let frames = 0;
let fpsT = start;
let fpsVal = 0;

function loop(now) {
  const preset = currentPreset();
  const duration = state.export.duration;
  const elapsed = (now - start) / 1000;
  const phase = (elapsed / duration) % 1;   // preview loops at export duration

  renderer.render(canvas, preset, state.params, canvas.width, canvas.height, phase, elapsed);

  // FPS counter
  frames++;
  if (now - fpsT >= 500) { fpsVal = Math.round((frames * 1000) / (now - fpsT)); frames = 0; fpsT = now; }
  statusEl.textContent =
    `${preset.name}  ·  ${state.export.width}×${state.export.height}  ·  ${state.export.duration}s @ ${state.export.fps}fps  ·  ${fpsVal} fps preview`;

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
