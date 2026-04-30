// src/utils/storage.js
class Storage {
  constructor() {
    this.store = {};
  }

  getWindowState() {
    const saved = this.store.windowState;
    if (saved) return saved;
    return { width: 500, height: 150, x: null, y: null, isAlwaysOnTop: false };
  }

  setWindowState(state) {
    this.store.windowState = state;
  }

  getTheme() {
    const saved = this.store.theme;
    if (saved) return saved;
    return { preset: 'dark', customBg: null, customFont: null };
  }

  setTheme(theme) {
    this.store.theme = theme;
  }

  getTTSConfig() {
    const saved = this.store.tts;
    if (saved) return saved;
    return { enabled: true, mode: 'brief' };
  }

  setTTSConfig(config) {
    this.store.tts = config;
  }

  // For Electron integration - will be called from preload
  loadFromElectron(store) {
    this.store = store || {};
  }

  getAll() {
    return this.store;
  }
}

module.exports = Storage;