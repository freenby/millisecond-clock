// tests/time.test.js
const { formatTime, formatTimeParts, getHourForTTS, getFullTimeForTTS } = require('../src/utils/time');

describe('formatTime', () => {
  test('formats time with centiseconds', () => {
    const date = new Date(2026, 0, 1, 12, 34, 56, 780);
    const result = formatTime(date);
    expect(result).toBe('12:34:56.78');
  });

  test('pads single digit hours', () => {
    const date = new Date(2026, 0, 1, 9, 5, 3, 120);
    const result = formatTime(date);
    expect(result).toBe('09:05:03.12');
  });

  test('handles zero centiseconds', () => {
    const date = new Date(2026, 0, 1, 12, 0, 0, 0);
    const result = formatTime(date);
    expect(result).toBe('12:00:00.00');
  });
});

describe('formatTimeParts', () => {
  test('splits time into main and sub parts', () => {
    const date = new Date(2026, 0, 1, 12, 34, 56, 780);
    const result = formatTimeParts(date);
    expect(result.main).toBe('12:34:56');
    expect(result.sub).toBe('78');
  });
});

describe('getHourForTTS', () => {
  test('returns hour for brief announcement', () => {
    const date = new Date(2026, 0, 1, 15, 0, 0);
    expect(getHourForTTS(date)).toBe(15);
  });
});

describe('getFullTimeForTTS', () => {
  test('returns hours and minutes for full announcement', () => {
    const date = new Date(2026, 0, 1, 14, 30, 0);
    const result = getFullTimeForTTS(date);
    expect(result).toEqual({ hours: 14, minutes: 30 });
  });
});