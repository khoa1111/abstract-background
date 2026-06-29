// Tiny central store. Components subscribe to change events.
import { byId, defaultsFor, PRESETS } from './presets/registry.js';

const listeners = {};

export const state = {
  presetId: PRESETS[0].id,
  params: defaultsFor(PRESETS[0]),
  export: { width: 1920, height: 1080, fps: 30, duration: 6 },
  safeArea: false,
};

export function on(evt, fn) { (listeners[evt] ||= []).push(fn); }
export function emit(evt) { (listeners[evt] || []).forEach((fn) => fn()); }

export function currentPreset() { return byId(state.presetId); }

export function selectPreset(id) {
  if (id === state.presetId) return;
  state.presetId = id;
  state.params = defaultsFor(byId(id));
  emit('preset');
  emit('params');
}

export function setParam(key, value) {
  state.params[key] = value;
  emit('params');
}

export function resetParams() {
  state.params = defaultsFor(currentPreset());
  emit('preset');   // rebuild controls + values
  emit('params');
}

export function setExport(patch) {
  Object.assign(state.export, patch);
  emit('export');
}
