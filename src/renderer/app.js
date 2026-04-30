// src/renderer/app.js

// Time formatting (inline for renderer)
function formatTime(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const centiseconds = String(Math.floor(date.getMilliseconds() / 10)).padStart(2, '0');
  return { main: `${hours}:${minutes}:${seconds}`, sub: centiseconds };
}

// Font scaling based on window width
function updateFontSize() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  // Scale font based on smaller dimension (base: 500px -> 48px)
  // Increased scaling factor to make clock larger relative to window
  const baseSize = Math.min(width, height);
  const mainFontSize = Math.max(32, Math.min(120, baseSize * 0.6));
  const subFontSize = Math.max(20, Math.min(80, mainFontSize * 0.5));

  document.querySelector('.time-main').style.fontSize = `${mainFontSize}px`;
  document.querySelector('.time-sub').style.fontSize = `${subFontSize}px`;
}

// Update time display
function updateTime() {
  const now = new Date();
  const { main, sub } = formatTime(now);

  document.querySelector('.time-main').textContent = main;
  document.querySelector('.time-sub').textContent = `.${sub}`;
}

// Store interval ID for cleanup
let timeIntervalId = null;

// Theme application
function applyTheme(theme) {
  const body = document.body;

  // Remove all theme classes
  body.classList.remove('theme-dark', 'theme-green', 'theme-light', 'theme-gradient');

  if (theme.customBg || theme.customFont) {
    // Custom theme - set all CSS variables
    body.style.background = theme.customBg || '#0d0d0d';
    const fontColor = theme.customFont || '#ffffff';
    body.style.setProperty('--bg-color', theme.customBg || '#0d0d0d');
    body.style.setProperty('--font-color', fontColor);
    body.style.setProperty('--font-color-sub', getSubColor(fontColor));
    body.style.setProperty('--btn-bg', theme.customBg || '#0d0d0d');
    body.style.setProperty('--btn-border', fontColor);
    body.style.setProperty('--btn-color', fontColor);
    body.style.setProperty('--btn-active-bg', adjustBrightness(theme.customBg || '#0d0d0d', 20));
  } else {
    // Preset theme - use CSS class
    body.classList.add(`theme-${theme.preset || 'dark'}`);
    // Don't set inline background - let CSS variable handle it via theme class
    body.style.removeProperty('background');
    body.style.removeProperty('--bg-color');
    body.style.removeProperty('--font-color');
    body.style.removeProperty('--font-color-sub');
    body.style.removeProperty('--btn-bg');
    body.style.removeProperty('--btn-border');
    body.style.removeProperty('--btn-color');
    body.style.removeProperty('--btn-active-bg');
  }
}

// Adjust brightness for button active state
function adjustBrightness(color, amount) {
  if (!color.startsWith('#')) return color;
  const hex = color.slice(1);
  const r = Math.min(255, parseInt(hex.slice(0, 2), 16) + amount);
  const g = Math.min(255, parseInt(hex.slice(2, 4), 16) + amount);
  const b = Math.min(255, parseInt(hex.slice(4, 6), 16) + amount);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

// Handle both hex and rgb formats for sub-color opacity
function getSubColor(color) {
  if (!color) {
    return 'rgba(255, 255, 255, 0.6)';
  }
  // If hex color, append opacity
  if (color.startsWith('#')) {
    return color + '99';
  }
  // If rgb/rgba, convert to rgba with 0.6 opacity
  if (color.startsWith('rgb')) {
    const match = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (match) {
      return `rgba(${match[1]}, ${match[2]}, ${match[3]}, 0.6)`;
    }
  }
  // Fallback
  return 'rgba(255, 255, 255, 0.6)';
}

// Initialize
async function init() {
  try {
    // Load saved theme
    const theme = await window.electronAPI.getTheme();
    applyTheme(theme);

    // Start time update loop (10ms interval for centisecond precision)
    updateTime();
    timeIntervalId = setInterval(updateTime, 10);

    // Initial font size
    updateFontSize();

    // Listen for window resize
    window.addEventListener('resize', updateFontSize);
  } catch (error) {
    console.error('Initialization error:', error);
  }
}

// Context menu - use native Electron menu
const clockContainer = document.querySelector('.clock-container');

clockContainer.addEventListener('contextmenu', (e) => {
  // Don't show menu if clicking on close button
  if (e.target.closest('.btn-close')) return;

  e.preventDefault();

  // Show native context menu at click position
  window.electronAPI.showContextMenu(e.clientX, e.clientY);
});

// Listen for state updates from main process
window.electronAPI.onStateUpdate((data) => {
  // State updates are handled by the native menu directly
  // This is for potential future use if needed
});

// Close button
document.getElementById('btn-close').addEventListener('click', () => {
  window.electronAPI.closeWindow();
});

// Listen for theme updates from settings window
window.electronAPI.onThemeUpdate((theme) => {
  applyTheme(theme);
});

// Start app
init();