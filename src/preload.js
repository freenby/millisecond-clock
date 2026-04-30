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
  closeWindow: () => ipcRenderer.send('close-window'),
  openSettings: () => ipcRenderer.send('open-settings'),
  closeSettings: () => ipcRenderer.send('close-settings'),

  // Context menu
  showContextMenu: (x, y) => ipcRenderer.send('show-context-menu', { x, y }),

  // Events
  onWindowResize: (callback) => {
    const handler = (event, data) => callback(data);
    ipcRenderer.on('window-resize', handler);
    return () => ipcRenderer.removeListener('window-resize', handler);
  },
  onHourChange: (callback) => {
    const handler = (event, data) => callback(data);
    ipcRenderer.on('hour-change', handler);
    return () => ipcRenderer.removeListener('hour-change', handler);
  },
  onThemeUpdate: (callback) => {
    const handler = (event, data) => callback(data);
    ipcRenderer.on('theme-updated', handler);
    return () => ipcRenderer.removeListener('theme-updated', handler);
  },
  onStateUpdate: (callback) => {
    const handler = (event, data) => callback(data);
    ipcRenderer.on('state-updated', handler);
    return () => ipcRenderer.removeListener('state-updated', handler);
  }
});