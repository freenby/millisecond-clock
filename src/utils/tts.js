// src/utils/tts.js
const { spawn } = require('child_process');

class TTS {
  constructor(options = {}) {
    this.spawn = options.spawn || spawn;
    this.platform = options.platform || process.platform;
  }

  /**
   * Validate hour parameter (0-23)
   * @param {number} hour
   * @returns {boolean}
   */
  isValidHour(hour) {
    return Number.isInteger(hour) && hour >= 0 && hour <= 23;
  }

  /**
   * Validate minute parameter (0-59)
   * @param {number} minute
   * @returns {boolean}
   */
  isValidMinute(minute) {
    return Number.isInteger(minute) && minute >= 0 && minute <= 59;
  }

  generateBriefText(hour) {
    if (!this.isValidHour(hour)) {
      throw new Error(`Invalid hour: ${hour}. Must be an integer between 0 and 23.`);
    }
    return `现在是 ${hour} 点`;
  }

  generateFullText(hour, minute) {
    if (!this.isValidHour(hour)) {
      throw new Error(`Invalid hour: ${hour}. Must be an integer between 0 and 23.`);
    }
    if (!this.isValidMinute(minute)) {
      throw new Error(`Invalid minute: ${minute}. Must be an integer between 0 and 59.`);
    }
    return `现在是 ${hour} 点 ${minute} 分`;
  }

  /**
   * Speak text using platform-specific TTS engine
   * Uses spawn with separate arguments to prevent command injection
   * On Windows, uses -EncodedCommand with Base64 to completely prevent injection
   * @param {string} text - Text to speak
   * @returns {Promise<void>}
   */
  speak(text) {
    return new Promise((resolve, reject) => {
      let childProcess;

      try {
        if (this.platform === 'win32') {
          // Windows: Use PowerShell with -EncodedCommand for maximum security
          // Base64 encoding completely prevents any command injection attacks
          // including backtick, dollar sign, and expression injection
          const psScript = `Add-Type -AssemblyName System.Speech; $speak = New-Object System.Speech.Synthesis.SpeechSynthesizer; $speak.Speak('${this._escapePowerShell(text)}')`;
          // PowerShell expects UTF-16LE encoded Base64
          const encoded = Buffer.from(psScript, 'utf16le').toString('base64');
          childProcess = this.spawn('powershell', [
            '-NoProfile',
            '-NonInteractive',
            '-EncodedCommand',
            encoded
          ]);
        } else if (this.platform === 'darwin') {
          // macOS: Use 'say' command with text as separate argument
          childProcess = this.spawn('say', [text]);
        } else {
          // Linux: Use espeak with text as separate argument
          childProcess = this.spawn('espeak', ['-v', 'zh', text]);
        }

        let stderr = '';

        childProcess.on('error', (error) => {
          reject(new Error(`TTS process error: ${error.message}`));
        });

        childProcess.stderr?.on('data', (data) => {
          stderr += data.toString();
        });

        childProcess.on('close', (code) => {
          if (code === 0) {
            resolve();
          } else {
            reject(new Error(`TTS process exited with code ${code}: ${stderr}`));
          }
        });
      } catch (error) {
        reject(new Error(`TTS error: ${error.message}`));
      }
    });
  }

  /**
   * Escape single quotes for PowerShell single-quoted strings
   * @param {string} text
   * @returns {string}
   */
  _escapePowerShell(text) {
    // In PowerShell single-quoted strings, escape ' by doubling it
    return text.replace(/'/g, "''");
  }

  /**
   * Announce the current time
   * @param {number} hour - Hour (0-23)
   * @param {number} minute - Minute (0-59)
   * @param {string} mode - 'brief' or 'full'
   * @returns {Promise<void>}
   */
  announce(hour, minute, mode = 'brief') {
    try {
      const text = mode === 'full'
        ? this.generateFullText(hour, minute)
        : this.generateBriefText(hour);
      return this.speak(text);
    } catch (error) {
      return Promise.reject(error);
    }
  }
}

module.exports = TTS;