// Right rail (top): parameter inspector. Controls are generated automatically
// from the current preset's param schema — adding a preset needs zero UI code.
import { state, currentPreset, setParam, resetParams, on } from '../state.js';

export function initInspector() {
  const root = document.getElementById('inspector');
  const title = document.getElementById('inspectorTitle');
  document.getElementById('resetBtn').addEventListener('click', resetParams);

  function build() {
    const preset = currentPreset();
    title.textContent = preset.name;
    root.innerHTML = '';
    for (const f of preset.params) root.appendChild(control(f));
  }

  function control(f) {
    const wrap = document.createElement('div');
    wrap.className = 'field';
    const val = state.params[f.key];

    if (f.type === 'range') {
      wrap.innerHTML = `
        <div class="row"><label>${f.label}</label><span class="val" data-val></span></div>
        <input type="range" min="${f.min}" max="${f.max}" step="${f.step}" value="${val}">`;
      const input = wrap.querySelector('input');
      const out = wrap.querySelector('[data-val]');
      const fmt = (v) => (f.step >= 1 ? String(v) : (+v).toFixed(2));
      out.textContent = fmt(val);
      input.addEventListener('input', () => { out.textContent = fmt(input.value); setParam(f.key, +input.value); });
    }

    else if (f.type === 'color') {
      wrap.innerHTML = `
        <div class="row"><label>${f.label}</label>
        <input type="color" value="${val}"></div>`;
      wrap.querySelector('input').addEventListener('input', (e) => setParam(f.key, e.target.value));
    }

    else if (f.type === 'palette') {
      wrap.innerHTML = `<div class="row"><label>${f.label}</label></div><div class="palette-row"></div>`;
      const row = wrap.querySelector('.palette-row');
      renderPalette(row, f);
    }

    else if (f.type === 'select') {
      const opts = f.options.map((o) => `<option value="${o.value}" ${o.value == val ? 'selected' : ''}>${o.label}</option>`).join('');
      wrap.innerHTML = `<div class="row"><label>${f.label}</label></div><select>${opts}</select>`;
      wrap.querySelector('select').addEventListener('change', (e) => setParam(f.key, e.target.value));
    }

    else if (f.type === 'toggle') {
      wrap.innerHTML = `<div class="row"><label>${f.label}</label>
        <span class="switch"><input type="checkbox" ${val ? 'checked' : ''}><span class="track"></span></span></div>`;
      wrap.querySelector('input').addEventListener('change', (e) => setParam(f.key, e.target.checked ? 1 : 0));
    }

    return wrap;
  }

  function renderPalette(row, f) {
    row.innerHTML = '';
    const colors = state.params[f.key];
    const max = f.max || 6;
    colors.forEach((c, i) => {
      const mini = document.createElement('div');
      mini.className = 'mini';
      const inp = document.createElement('input');
      inp.type = 'color';
      inp.value = c;
      inp.addEventListener('input', () => { colors[i] = inp.value; setParam(f.key, colors); });
      mini.appendChild(inp);
      // remove on double click (keep >= 2)
      inp.title = 'double-click to remove';
      inp.addEventListener('dblclick', () => {
        if (colors.length > 2) { colors.splice(i, 1); setParam(f.key, colors); renderPalette(row, f); }
      });
      row.appendChild(mini);
    });
    if (colors.length < max) {
      const add = document.createElement('button');
      add.className = 'icon-btn';
      add.textContent = '+';
      add.title = 'Add color';
      add.addEventListener('click', () => {
        colors.push(colors[colors.length - 1]);
        setParam(f.key, colors);
        renderPalette(row, f);
      });
      row.appendChild(add);
    }
  }

  build();
  on('preset', build);
}
