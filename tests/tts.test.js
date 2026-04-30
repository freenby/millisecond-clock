// tests/tts.test.js
const TTS = require('../src/utils/tts');

describe('TTS', () => {
  let tts;
  let mockSpawn;
  let mockChildProcess;

  beforeEach(() => {
    mockChildProcess = {
      on: jest.fn(),
      stderr: {
        on: jest.fn()
      }
    };
    mockSpawn = jest.fn(() => mockChildProcess);
    tts = new TTS({ spawn: mockSpawn, platform: 'win32' });
  });

  describe('Input Validation', () => {
    test('isValidHour returns true for valid hours (0-23)', () => {
      expect(tts.isValidHour(0)).toBe(true);
      expect(tts.isValidHour(12)).toBe(true);
      expect(tts.isValidHour(23)).toBe(true);
    });

    test('isValidHour returns false for invalid hours', () => {
      expect(tts.isValidHour(-1)).toBe(false);
      expect(tts.isValidHour(24)).toBe(false);
      expect(tts.isValidHour(12.5)).toBe(false);
      expect(tts.isValidHour('12')).toBe(false);
      expect(tts.isValidHour(null)).toBe(false);
      expect(tts.isValidHour(undefined)).toBe(false);
    });

    test('isValidMinute returns true for valid minutes (0-59)', () => {
      expect(tts.isValidMinute(0)).toBe(true);
      expect(tts.isValidMinute(30)).toBe(true);
      expect(tts.isValidMinute(59)).toBe(true);
    });

    test('isValidMinute returns false for invalid minutes', () => {
      expect(tts.isValidMinute(-1)).toBe(false);
      expect(tts.isValidMinute(60)).toBe(false);
      expect(tts.isValidMinute(30.5)).toBe(false);
      expect(tts.isValidMinute('30')).toBe(false);
      expect(tts.isValidMinute(null)).toBe(false);
      expect(tts.isValidMinute(undefined)).toBe(false);
    });

    test('generateBriefText throws for invalid hour', () => {
      expect(() => tts.generateBriefText(-1)).toThrow('Invalid hour');
      expect(() => tts.generateBriefText(24)).toThrow('Invalid hour');
      expect(() => tts.generateBriefText('12')).toThrow('Invalid hour');
    });

    test('generateFullText throws for invalid hour', () => {
      expect(() => tts.generateFullText(-1, 30)).toThrow('Invalid hour');
      expect(() => tts.generateFullText(24, 30)).toThrow('Invalid hour');
    });

    test('generateFullText throws for invalid minute', () => {
      expect(() => tts.generateFullText(12, -1)).toThrow('Invalid minute');
      expect(() => tts.generateFullText(12, 60)).toThrow('Invalid minute');
      expect(() => tts.generateFullText(12, '30')).toThrow('Invalid minute');
    });
  });

  describe('Text Generation', () => {
    test('generateBriefText creates correct brief announcement', () => {
      const text = tts.generateBriefText(12);
      expect(text).toBe('现在是 12 点');
    });

    test('generateFullText creates correct full announcement', () => {
      const text = tts.generateFullText(12, 30);
      expect(text).toBe('现在是 12 点 30 分');
    });
  });

  describe('speak() - Command Injection Prevention', () => {
    test('speak returns a Promise', () => {
      const result = tts.speak('test');
      expect(result).toBeInstanceOf(Promise);
    });

    test('speak on Windows uses spawn with powershell and -EncodedCommand', async () => {
      const speakPromise = tts.speak('测试文本');

      // Simulate successful close
      const closeCallback = mockChildProcess.on.mock.calls.find(
        call => call[0] === 'close'
      )[1];
      closeCallback(0);

      await speakPromise;

      expect(mockSpawn).toHaveBeenCalledWith(
        'powershell',
        expect.arrayContaining([
          '-NoProfile',
          '-NonInteractive',
          '-EncodedCommand'
        ])
      );
      // Verify the command is Base64 encoded (not plaintext)
      const spawnArgs = mockSpawn.mock.calls[0][1];
      const encodedCommand = spawnArgs[spawnArgs.length - 1];
      // Base64 encoded string should not contain the original text directly
      expect(encodedCommand).not.toContain("测试文本");
      // Verify we can decode it and find the text
      const decoded = Buffer.from(encodedCommand, 'base64').toString('utf16le');
      expect(decoded).toContain("测试文本");
    });

    test('speak on macOS uses spawn with say command', async () => {
      const macTTS = new TTS({ spawn: mockSpawn, platform: 'darwin' });
      const speakPromise = macTTS.speak('测试文本');

      const closeCallback = mockChildProcess.on.mock.calls.find(
        call => call[0] === 'close'
      )[1];
      closeCallback(0);

      await speakPromise;

      // Verify spawn is called with 'say' as command and text as separate arg
      expect(mockSpawn).toHaveBeenCalledWith('say', ['测试文本']);
    });

    test('speak on Linux uses spawn with espeak command', async () => {
      const linuxTTS = new TTS({ spawn: mockSpawn, platform: 'linux' });
      const speakPromise = linuxTTS.speak('测试文本');

      const closeCallback = mockChildProcess.on.mock.calls.find(
        call => call[0] === 'close'
      )[1];
      closeCallback(0);

      await speakPromise;

      // Verify spawn is called with 'espeak' and text as separate args
      expect(mockSpawn).toHaveBeenCalledWith('espeak', ['-v', 'zh', '测试文本']);
    });

    test('speak rejects on process error', async () => {
      const speakPromise = tts.speak('test');

      const errorCallback = mockChildProcess.on.mock.calls.find(
        call => call[0] === 'error'
      )[1];
      errorCallback(new Error('Spawn error'));

      await expect(speakPromise).rejects.toThrow('TTS process error');
    });

    test('speak rejects on non-zero exit code', async () => {
      const speakPromise = tts.speak('test');

      const closeCallback = mockChildProcess.on.mock.calls.find(
        call => call[0] === 'close'
      )[1];
      closeCallback(1);

      await expect(speakPromise).rejects.toThrow('TTS process exited with code 1');
    });

    test('speak handles command injection attempts safely via Base64 encoding', async () => {
      const maliciousText = "'); $(rm -rf /); echo ('`whoami";
      const speakPromise = tts.speak(maliciousText);

      const closeCallback = mockChildProcess.on.mock.calls.find(
        call => call[0] === 'close'
      )[1];
      closeCallback(0);

      await speakPromise;

      // The malicious text should be Base64 encoded, preventing any injection
      const spawnArgs = mockSpawn.mock.calls[0][1];
      // Verify -EncodedCommand is used (not -Command)
      expect(spawnArgs).toContain('-EncodedCommand');
      const encodedCommand = spawnArgs[spawnArgs.length - 1];
      // The encoded command should NOT contain plaintext malicious content
      expect(encodedCommand).not.toContain('$(');
      expect(encodedCommand).not.toContain('rm -rf');
      expect(encodedCommand).not.toContain('whoami');
      expect(encodedCommand).not.toContain('`');
      // Verify the encoded command is valid Base64
      expect(encodedCommand).toMatch(/^[A-Za-z0-9+/=]+$/);
    });

    test('speak safely handles backtick injection via Base64 encoding', async () => {
      const maliciousText = "`whoami";
      const speakPromise = tts.speak(maliciousText);

      const closeCallback = mockChildProcess.on.mock.calls.find(
        call => call[0] === 'close'
      )[1];
      closeCallback(0);

      await speakPromise;

      const spawnArgs = mockSpawn.mock.calls[0][1];
      const encodedCommand = spawnArgs[spawnArgs.length - 1];
      // Backticks should not appear in Base64 output
      expect(encodedCommand).not.toContain('`');
      // Verify it's valid Base64
      expect(encodedCommand).toMatch(/^[A-Za-z0-9+/=]+$/);
    });

    test('speak safely handles dollar sign injection via Base64 encoding', async () => {
      const maliciousText = "$(whoami)";
      const speakPromise = tts.speak(maliciousText);

      const closeCallback = mockChildProcess.on.mock.calls.find(
        call => call[0] === 'close'
      )[1];
      closeCallback(0);

      await speakPromise;

      const spawnArgs = mockSpawn.mock.calls[0][1];
      const encodedCommand = spawnArgs[spawnArgs.length - 1];
      // Dollar signs and parentheses should not appear in Base64 output
      expect(encodedCommand).not.toContain('$');
      expect(encodedCommand).not.toContain('(');
      expect(encodedCommand).toMatch(/^[A-Za-z0-9+/=]+$/);
    });
  });

  describe('_escapePowerShell', () => {
    test('escapes single quotes by doubling them', () => {
      expect(tts._escapePowerShell("test'value")).toBe("test''value");
      expect(tts._escapePowerShell("'test'")).toBe("''test''");
    });

    test('handles text without quotes unchanged', () => {
      expect(tts._escapePowerShell('normal text')).toBe('normal text');
    });
  });

  describe('announce()', () => {
    test('announce returns a Promise', async () => {
      const announcePromise = tts.announce(14, 0, 'brief');

      const closeCallback = mockChildProcess.on.mock.calls.find(
        call => call[0] === 'close'
      )[1];
      closeCallback(0);

      const result = await announcePromise;
      expect(result).toBeUndefined();
    });

    test('announce brief mode', async () => {
      const announcePromise = tts.announce(14, 0, 'brief');

      const closeCallback = mockChildProcess.on.mock.calls.find(
        call => call[0] === 'close'
      )[1];
      closeCallback(0);

      await announcePromise;

      expect(mockSpawn).toHaveBeenCalled();
      const spawnArgs = mockSpawn.mock.calls[0][1];
      // Verify -EncodedCommand is used
      expect(spawnArgs).toContain('-EncodedCommand');
      const encodedCommand = spawnArgs[spawnArgs.length - 1];
      // Decode and verify the text content
      const decoded = Buffer.from(encodedCommand, 'base64').toString('utf16le');
      expect(decoded).toContain('14 点');
      expect(decoded).not.toContain('分');
    });

    test('announce full mode', async () => {
      const announcePromise = tts.announce(14, 30, 'full');

      const closeCallback = mockChildProcess.on.mock.calls.find(
        call => call[0] === 'close'
      )[1];
      closeCallback(0);

      await announcePromise;

      expect(mockSpawn).toHaveBeenCalled();
      const spawnArgs = mockSpawn.mock.calls[0][1];
      // Verify -EncodedCommand is used
      expect(spawnArgs).toContain('-EncodedCommand');
      const encodedCommand = spawnArgs[spawnArgs.length - 1];
      // Decode and verify the text content
      const decoded = Buffer.from(encodedCommand, 'base64').toString('utf16le');
      expect(decoded).toContain('14 点');
      expect(decoded).toContain('30 分');
    });

    test('announce propagates validation errors from generateBriefText', async () => {
      await expect(tts.announce(25, 0, 'brief')).rejects.toThrow('Invalid hour');
    });

    test('announce propagates validation errors from generateFullText', async () => {
      await expect(tts.announce(12, 70, 'full')).rejects.toThrow('Invalid minute');
    });
  });
});