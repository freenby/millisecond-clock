// tests/tts.test.js
const TTS = require('../src/utils/tts');

describe('TTS', () => {
  let tts;
  let mockExec;

  beforeEach(() => {
    mockExec = jest.fn();
    tts = new TTS({ exec: mockExec, platform: 'win32' });
  });

  test('generateBriefText creates correct brief announcement', () => {
    const text = tts.generateBriefText(12);
    expect(text).toBe('现在是 12 点');
  });

  test('generateFullText creates correct full announcement', () => {
    const text = tts.generateFullText(12, 30);
    expect(text).toBe('现在是 12 点 30 分');
  });

  test('speak calls Windows PowerShell command', () => {
    tts.speak('测试文本');
    expect(mockExec).toHaveBeenCalledWith(
      expect.stringContaining('powershell'),
      expect.any(Function)
    );
  });

  test('speak on macOS uses say command', () => {
    const macTTS = new TTS({ exec: mockExec, platform: 'darwin' });
    macTTS.speak('测试文本');
    expect(mockExec).toHaveBeenCalledWith(
      expect.stringContaining('say'),
      expect.any(Function)
    );
  });

  test('speak on Linux uses espeak command', () => {
    const linuxTTS = new TTS({ exec: mockExec, platform: 'linux' });
    linuxTTS.speak('测试文本');
    expect(mockExec).toHaveBeenCalledWith(
      expect.stringContaining('espeak -v zh'),
      expect.any(Function)
    );
  });

  test('announce brief mode', () => {
    tts.announce(14, 0, 'brief');
    expect(mockExec).toHaveBeenCalled();
    const calledText = mockExec.mock.calls[0][0];
    expect(calledText).toContain('14 点');
    expect(calledText).not.toContain('分');
  });

  test('announce full mode', () => {
    tts.announce(14, 30, 'full');
    expect(mockExec).toHaveBeenCalled();
    const calledText = mockExec.mock.calls[0][0];
    expect(calledText).toContain('14 点');
    expect(calledText).toContain('30 分');
  });
});