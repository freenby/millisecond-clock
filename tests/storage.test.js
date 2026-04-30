// tests/storage.test.js
const Storage = require('../src/utils/storage');

describe('Storage', () => {
  let storage;

  beforeEach(() => {
    storage = new Storage();
  });

  test('getWindowState returns default when not set', () => {
    const state = storage.getWindowState();
    expect(state).toEqual({
      width: 500,
      height: 150,
      x: null,
      y: null,
      isAlwaysOnTop: false
    });
  });

  test('setWindowState saves state correctly', () => {
    const state = { width: 600, height: 200, x: 100, y: 50, isAlwaysOnTop: true };
    storage.setWindowState(state);
    expect(storage.getWindowState()).toEqual(state);
  });

  test('getTheme returns default theme', () => {
    const theme = storage.getTheme();
    expect(theme).toEqual({
      preset: 'dark',
      customBg: null,
      customFont: null
    });
  });

  test('setTheme saves theme correctly', () => {
    const theme = { preset: 'light', customBg: '#ffffff', customFont: '#000000' };
    storage.setTheme(theme);
    expect(storage.getTheme()).toEqual(theme);
  });

  test('getTTSConfig returns default config', () => {
    const config = storage.getTTSConfig();
    expect(config).toEqual({
      enabled: true,
      mode: 'brief'
    });
  });

  test('setTTSConfig saves config correctly', () => {
    const config = { enabled: false, mode: 'full' };
    storage.setTTSConfig(config);
    expect(storage.getTTSConfig()).toEqual(config);
  });

  test('loadFromElectron loads store data', () => {
    const storeData = {
      windowState: { width: 800, height: 300, x: 50, y: 25, isAlwaysOnTop: true },
      theme: { preset: 'light', customBg: '#fff', customFont: '#000' },
      tts: { enabled: false, mode: 'full' }
    };
    storage.loadFromElectron(storeData);
    expect(storage.getWindowState()).toEqual(storeData.windowState);
    expect(storage.getTheme()).toEqual(storeData.theme);
    expect(storage.getTTSConfig()).toEqual(storeData.tts);
  });

  test('loadFromElectron handles null/undefined', () => {
    storage.loadFromElectron(null);
    expect(storage.getAll()).toEqual({});
    storage.loadFromElectron(undefined);
    expect(storage.getAll()).toEqual({});
  });

  test('getAll returns entire store', () => {
    const state = { width: 700, height: 250, x: 0, y: 0, isAlwaysOnTop: false };
    const theme = { preset: 'dark', customBg: null, customFont: null };
    const tts = { enabled: true, mode: 'brief' };
    storage.setWindowState(state);
    storage.setTheme(theme);
    storage.setTTSConfig(tts);
    const all = storage.getAll();
    expect(all).toEqual({
      windowState: state,
      theme: theme,
      tts: tts
    });
  });

  // Reference isolation tests
  test('getWindowState returns a copy (mutation safe)', () => {
    const state = { width: 600, height: 200, x: 100, y: 50, isAlwaysOnTop: true };
    storage.setWindowState(state);
    const retrieved = storage.getWindowState();
    retrieved.width = 9999;
    expect(storage.getWindowState().width).toBe(600);
  });

  test('setWindowState stores a copy (mutation safe)', () => {
    const state = { width: 600, height: 200, x: 100, y: 50, isAlwaysOnTop: true };
    storage.setWindowState(state);
    state.width = 9999;
    expect(storage.getWindowState().width).toBe(600);
  });

  test('getTheme returns a copy (mutation safe)', () => {
    const theme = { preset: 'light', customBg: '#ffffff', customFont: '#000000' };
    storage.setTheme(theme);
    const retrieved = storage.getTheme();
    retrieved.preset = 'modified';
    expect(storage.getTheme().preset).toBe('light');
  });

  test('setTheme stores a copy (mutation safe)', () => {
    const theme = { preset: 'light', customBg: '#ffffff', customFont: '#000000' };
    storage.setTheme(theme);
    theme.preset = 'modified';
    expect(storage.getTheme().preset).toBe('light');
  });

  test('getTTSConfig returns a copy (mutation safe)', () => {
    const config = { enabled: false, mode: 'full' };
    storage.setTTSConfig(config);
    const retrieved = storage.getTTSConfig();
    retrieved.enabled = true;
    expect(storage.getTTSConfig().enabled).toBe(false);
  });

  test('setTTSConfig stores a copy (mutation safe)', () => {
    const config = { enabled: false, mode: 'full' };
    storage.setTTSConfig(config);
    config.mode = 'modified';
    expect(storage.getTTSConfig().mode).toBe('full');
  });

  test('loadFromElectron stores a copy (mutation safe)', () => {
    const storeData = {
      windowState: { width: 800, height: 300, x: 50, y: 25, isAlwaysOnTop: true }
    };
    storage.loadFromElectron(storeData);
    storeData.windowState.width = 9999;
    expect(storage.getWindowState().width).toBe(800);
  });

  test('getAll returns a copy (mutation safe)', () => {
    const state = { width: 600, height: 200, x: 100, y: 50, isAlwaysOnTop: true };
    storage.setWindowState(state);
    const all = storage.getAll();
    all.windowState.width = 9999;
    expect(storage.getWindowState().width).toBe(600);
  });
});