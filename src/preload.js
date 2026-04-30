// src/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Window state
  getWindowState: () => ipcRenderer.invoke('get-window-state'),
  setWindowState: (state) => ipcRenderer.send('set-window-state', state),

  // Theme
  getTheme: () => ipcRenderer.invoke('get-theme'),
  setTheme: (theme) => ipcRenderer.send('set-theme', theme),

  // TTS
  getTTSConfig: () => ipcRenderer.invoke('get-tts-config'),
  setTTSConfig: (config) => ipcRenderer.send('set-tts-config', config),
  speak: (text) => ipcRenderer.send('speak', text),

  // Window controls
  setAlwaysOnTop: (value) => ipcRenderer.send('set-always-on-top', value),
  openSettings: () => ipcRenderer.send('open-settings'),
  closeSettings: () => ipcRenderer.send('close-settings'),

  // Events
  onWindowResize: (callback) => ipcRenderer.on('window-resize', callback),
  onHourChange: (callback) => ipcRenderer.on('hour-change', callback),
  onThemeUpdate: (callback) => ipcRenderer.on('theme-updated', callback)
});