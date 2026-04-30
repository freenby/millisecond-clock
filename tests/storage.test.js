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
});