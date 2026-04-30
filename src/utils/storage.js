// src/utils/storage.js
// Deep copy helper using JSON
const deepCopy = (obj) => JSON.parse(JSON.stringify(obj));

class Storage {
  constructor() {
    this.store = {};
  }

  getWindowState() {
    const saved = this.store.windowState;
    if (saved) return deepCopy(saved);
    return { width: 500, height: 150, x: null, y: null, isAlwaysOnTop: false };
  }

  setWindowState(state) {
    this.store.windowState = deepCopy(state);
  }

  getTheme() {
    const saved = this.store.theme;
    if (saved) return deepCopy(saved);
    return { preset: 'dark', customBg: null, customFont: null };
  }

  setTheme(theme) {
    this.store.theme = deepCopy(theme);
  }

  getTTSConfig() {
    const saved = this.store.tts;
    if (saved) return deepCopy(saved);
    return { enabled: true, mode: 'brief' };
  }

  setTTSConfig(config) {
    this.store.tts = deepCopy(config);
  }

  // For Electron integration - will be called from preload
  loadFromElectron(store) {
    this.store = deepCopy(store || {});
  }

  getAll() {
    return deepCopy(this.store);
  }
}

module.exports = Storage;