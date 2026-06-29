// Left rail: preset library grouped by category.
import { categories } from '../presets/registry.js';
import { state, selectPreset, on } from '../state.js';

export function initLibrary() {
  const root = document.getElementById('library');

  function render() {
    root.innerHTML = '';
    for (const { cat, items } of categories()) {
      const label = document.createElement('div');
      label.className = 'cat-label';
      label.textContent = cat;
      root.appendChild(label);

      for (const p of items) {
        const el = document.createElement('div');
        el.className = 'preset' + (p.id === state.presetId ? ' active' : '');
        el.innerHTML = `
          <div class="swatch" style="background:${p.thumb}"></div>
          <div class="meta">
            <div class="name">${p.name}</div>
            <div class="desc">${p.desc}</div>
          </div>`;
        el.addEventListener('click', () => selectPreset(p.id));
        root.appendChild(el);
      }
    }
  }

  render();
  on('preset', render);
}
