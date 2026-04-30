// src/renderer/settings.js

async function initSettings() {
  try {
    // Load current theme
    const theme = await window.electronAPI.getTheme();

    // Apply theme to settings window
    document.body.className = `theme-${theme.preset || 'dark'}`;
    if (theme.customBg) {
      document.body.style.background = theme.customBg;
    }

    // Mark selected preset
    const themeOptions = document.querySelectorAll('.theme-option');
    themeOptions.forEach(opt => {
      opt.classList.toggle('selected', opt.dataset.theme === theme.preset && !theme.customBg);
    });

    // Set custom color inputs
    document.getElementById('custom-bg').value = theme.customBg || '#0d0d0d';
    document.getElementById('custom-font').value = theme.customFont || '#ffffff';

    // Load TTS config
    const ttsConfig = await window.electronAPI.getTTSConfig();
    const toggle = document.getElementById('tts-toggle');
    toggle.classList.toggle('active', ttsConfig.enabled);
    toggle.setAttribute('aria-checked', ttsConfig.enabled);
    document.getElementById('tts-brief').checked = ttsConfig.mode === 'brief';
    document.getElementById('tts-full').checked = ttsConfig.mode === 'full';
  } catch (error) {
    console.error('Settings initialization error:', error);
  }
}

// Theme preset click handler
document.querySelectorAll('.theme-option').forEach(opt => {
  opt.addEventListener('click', async () => {
    try {
      const preset = opt.dataset.theme;

      // Update selection
      document.querySelectorAll('.theme-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');

      // Apply to settings window
      document.body.className = `theme-${preset}`;
      document.body.style.background = '';

      // Save and notify main window
      const theme = { preset, customBg: null, customFont: null };
      window.electronAPI.setTheme(theme);
    } catch (error) {
      console.error('Theme preset error:', error);
    }
  });
});

// Custom color apply handler
document.getElementById('apply-custom').addEventListener('click', async () => {
  try {
    const customBg = document.getElementById('custom-bg').value;
    const customFont = document.getElementById('custom-font').value;

    // Apply to settings window
    document.body.style.background = customBg;
    document.querySelectorAll('.theme-option').forEach(o => o.classList.remove('selected'));

    // Save
    const theme = { preset: 'custom', customBg, customFont };
    window.electronAPI.setTheme(theme);
  } catch (error) {
    console.error('Custom color error:', error);
  }
});

// TTS toggle handler
document.getElementById('tts-toggle').addEventListener('click', async () => {
  const toggle = document.getElementById('tts-toggle');
  const isActive = toggle.classList.toggle('active');
  toggle.setAttribute('aria-checked', isActive);

  try {
    const config = await window.electronAPI.getTTSConfig();
    config.enabled = isActive;
    window.electronAPI.setTTSConfig(config);
  } catch (error) {
    console.error('TTS config error:', error);
  }
});

// TTS mode change handler
document.querySelectorAll('input[name="tts-mode"]').forEach(radio => {
  radio.addEventListener('change', async (e) => {
    try {
      const config = await window.electronAPI.getTTSConfig();
      config.mode = e.target.value;
      window.electronAPI.setTTSConfig(config);
    } catch (error) {
      console.error('TTS mode error:', error);
    }
  });
});

// Close button
document.getElementById('close-settings').addEventListener('click', () => {
  window.electronAPI.closeSettings();
});

// Initialize
initSettings();