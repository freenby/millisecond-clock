// src/utils/tts.js
class TTS {
  constructor(options = {}) {
    this.exec = options.exec || require('child_process').exec;
    this.platform = options.platform || process.platform;
  }

  generateBriefText(hour) {
    return `现在是 ${hour} 点`;
  }

  generateFullText(hour, minute) {
    return `现在是 ${hour} 点 ${minute} 分`;
  }

  speak(text) {
    let command;

    if (this.platform === 'win32') {
      command = `powershell -Command "Add-Type -AssemblyName System.Speech; $speak = New-Object System.Speech.Synthesis.SpeechSynthesizer; $speak.Speak('${text}')"`;
    } else if (this.platform === 'darwin') {
      command = `say '${text}'`;
    } else {
      command = `espeak -v zh '${text}'`;
    }

    this.exec(command, (error) => {
      if (error) {
        console.error('TTS error:', error.message);
      }
    });
  }

  announce(hour, minute, mode = 'brief') {
    const text = mode === 'full'
      ? this.generateFullText(hour, minute)
      : this.generateBriefText(hour);
    this.speak(text);
  }
}

module.exports = TTS;