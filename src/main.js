// src/main.js
const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const Storage = require('./utils/storage');
const TTS = require('./utils/tts');

const storage = new Storage();
let tts = null;
let mainWindow = null;
let settingsWindow = null;
let lastHour = -1;

function createWindow() {
  const windowState = storage.getWindowState();
  const { width, height, x, y, isAlwaysOnTop } = windowState;

  mainWindow = new BrowserWindow({
    width: width || 350,
    height: height || 80,
    x: x,
    y: y,
    minWidth: 200,
    minHeight: 60,
    frame: false,
    transparent: false,
    alwaysOnTop: isAlwaysOnTop,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // Save window state on close
  mainWindow.on('close', () => {
    try {
      if (mainWindow && !mainWindow.isDestroyed()) {
        const bounds = mainWindow.getBounds();
        storage.setWindowState({
          width: bounds.width,
          height: bounds.height,
          x: bounds.x,
          y: bounds.y,
          isAlwaysOnTop: mainWindow.isAlwaysOnTop()
        });
      }
    } catch (e) {
      // Window already destroyed, ignore
    }
  });

  // Notify renderer on resize
  mainWindow.on('resize', () => {
    try {
      if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
        const bounds = mainWindow.getBounds();
        mainWindow.webContents.send('window-resize', bounds);
      }
    } catch (e) {
      // Ignore
    }
  });

  return mainWindow;
}

// IPC handlers
ipcMain.handle('get-window-state', () => storage.getWindowState());
ipcMain.on('set-window-state', (event, state) => storage.setWindowState(state));

ipcMain.handle('get-theme', () => storage.getTheme());
ipcMain.on('set-theme', (event, theme) => {
  storage.setTheme(theme);
  try {
    if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
      mainWindow.webContents.send('theme-updated', theme);
    }
  } catch (e) {
    // Ignore
  }
});

ipcMain.handle('get-tts-config', () => storage.getTTSConfig());
ipcMain.on('set-tts-config', (event, config) => storage.setTTSConfig(config));

ipcMain.on('set-always-on-top', (event, value) => {
  try {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setAlwaysOnTop(value);
    }
  } catch (e) {
    // Ignore
  }
});

ipcMain.on('close-window', () => {
  try {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.close();
    }
  } catch (e) {
    // Ignore
  }
});

ipcMain.on('speak', (event, text) => {
  if (tts) tts.speak(text).catch(err => console.error('TTS error:', err));
});

ipcMain.on('open-settings', () => {
  if (settingsWindow) {
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 400,
    height: 500,
    parent: mainWindow,
    modal: true,
    frame: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  settingsWindow.loadFile(path.join(__dirname, 'renderer', 'settings.html'));
  settingsWindow.on('closed', () => {
    settingsWindow = null;
    try {
      if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
        mainWindow.webContents.send('theme-updated', storage.getTheme());
      }
    } catch (e) {
      // Ignore
    }
  });
});

ipcMain.on('close-settings', () => {
  if (settingsWindow) settingsWindow.close();
});

// Handle context menu request from renderer
ipcMain.on('show-context-menu', (event, { x, y }) => {
  const windowState = storage.getWindowState();
  const ttsConfig = storage.getTTSConfig();

  const template = [
    {
      label: `置顶 [${windowState.isAlwaysOnTop ? '开' : '关'}]`,
      click: () => {
        const newState = !mainWindow.isAlwaysOnTop();
        mainWindow.setAlwaysOnTop(newState);
        storage.setWindowState({ ...storage.getWindowState(), isAlwaysOnTop: newState });
        mainWindow.webContents.send('state-updated', { type: 'top', value: newState });
      }
    },
    {
      label: `报时 [${ttsConfig.enabled ? '开' : '关'}]`,
      click: () => {
        const newConfig = { ...ttsConfig, enabled: !ttsConfig.enabled };
        storage.setTTSConfig(newConfig);
        mainWindow.webContents.send('state-updated', { type: 'tts', value: newConfig.enabled });
      }
    },
    {
      label: '颜色',
      click: () => {
        const presets = ['dark', 'green', 'light', 'gradient'];
        const currentTheme = storage.getTheme();
        const current = currentTheme.preset || 'dark';
        const nextIndex = (presets.indexOf(current) + 1) % presets.length;
        const next = presets[nextIndex];
        const newTheme = { preset: next, customBg: null, customFont: null };
        storage.setTheme(newTheme);
        mainWindow.webContents.send('theme-updated', newTheme);
      }
    },
    { type: 'separator' },
    {
      label: '设置',
      click: () => {
        ipcMain.emit('open-settings');
      }
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  menu.popup({ window: mainWindow, x: Math.round(x), y: Math.round(y) });
});

let hasAnnouncedThisHour = false;

function startHourCheck() {
  setInterval(() => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentSecond = now.getSeconds();

    // Reset announcement flag when minute changes from 0
    if (currentMinute !== 0) {
      hasAnnouncedThisHour = false;
      lastHour = currentHour;
      return;
    }

    // Announce once per hour at minute 0 (tolerance for second timing)
    if (currentMinute === 0 && !hasAnnouncedThisHour && currentHour !== lastHour) {
      hasAnnouncedThisHour = true;
      lastHour = currentHour;
      const ttsConfig = storage.getTTSConfig();

      if (ttsConfig.enabled && tts) {
        tts.announce(currentHour, 0, ttsConfig.mode).catch(err => console.error('TTS error:', err));
      }

      try {
        if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
          mainWindow.webContents.send('hour-change', currentHour);
        }
      } catch (e) {
        // Ignore
      }
    }
  }, 1000);
}

app.whenReady().then(() => {
  tts = new TTS();
  mainWindow = createWindow();
  startHourCheck();
});

app.on('window-all-closed', () => {
  app.quit();
});