// src/main.js
const { app, BrowserWindow, ipcMain } = require('electron');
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
    width: width || 500,
    height: height || 150,
    x: x,
    y: y,
    minWidth: 300,
    minHeight: 100,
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
    const bounds = mainWindow.getBounds();
    storage.setWindowState({
      width: bounds.width,
      height: bounds.height,
      x: bounds.x,
      y: bounds.y,
      isAlwaysOnTop: mainWindow.isAlwaysOnTop()
    });
  });

  // Notify renderer on resize
  mainWindow.on('resize', () => {
    const bounds = mainWindow.getBounds();
    mainWindow.webContents.send('window-resize', bounds);
  });

  return mainWindow;
}

// IPC handlers
ipcMain.handle('get-window-state', () => storage.getWindowState());
ipcMain.on('set-window-state', (event, state) => storage.setWindowState(state));

ipcMain.handle('get-theme', () => storage.getTheme());
ipcMain.on('set-theme', (event, theme) => {
  storage.setTheme(theme);
  // Immediately notify main window of theme change
  if (mainWindow) {
    mainWindow.webContents.send('theme-updated', theme);
  }
});

ipcMain.handle('get-tts-config', () => storage.getTTSConfig());
ipcMain.on('set-tts-config', (event, config) => storage.setTTSConfig(config));

ipcMain.on('set-always-on-top', (event, value) => {
  if (mainWindow) mainWindow.setAlwaysOnTop(value);
});

ipcMain.on('close-window', () => {
  if (mainWindow) mainWindow.close();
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
    if (mainWindow) {
      mainWindow.webContents.send('theme-updated', storage.getTheme());
    }
  });
});

ipcMain.on('close-settings', () => {
  if (settingsWindow) settingsWindow.close();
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

      if (mainWindow) {
        mainWindow.webContents.send('hour-change', currentHour);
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

app.on('before-quit', () => {
  if (mainWindow) {
    const bounds = mainWindow.getBounds();
    storage.setWindowState({
      width: bounds.width,
      height: bounds.height,
      x: bounds.x,
      y: bounds.y,
      isAlwaysOnTop: mainWindow.isAlwaysOnTop()
    });
  }
});