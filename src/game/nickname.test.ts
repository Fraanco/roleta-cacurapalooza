import { describe, expect, it } from 'vitest';

import { normalizeAndKeyNickname, withNicknamePoints } from './nickname';

describe('normalizeAndKeyNickname', () => {
  it('trims, collapses whitespace, normalizes NFC, lowercases only the key, and preserves accents', () => {
    expect(normalizeAndKeyNickname('  JOA\u0303O\t  da Silva ')).toEqual({
      displayNickname: 'JOÃO da Silva',
      normalizedNickname: 'joão da silva',
    });
    expect(normalizeAndKeyNickname('Joao').normalizedNickname).not.toBe('joão');
  });

  it.each(['', ' \t\n ', 'a'.repeat(25)])('rejects invalid nickname %j', (value) => {
    expect(() => normalizeAndKeyNickname(value)).toThrow();
  });

  it('accepts normalized nicknames from one through twenty-four characters', () => {
    expect(normalizeAndKeyNickname('x').displayNickname).toBe('x');
    expect(normalizeAndKeyNickname(`  ${'x'.repeat(24)} `).displayNickname).toBe('x'.repeat(24));
  });
});

describe('withNicknamePoints', () => {
  it('keeps the first display spelling and immutably accumulates repeat normalized nicknames', () => {
    const initial = { maria: { displayNickname: 'Maria', points: 2 } };
    const next = withNicknamePoints(initial, '  MARIA ', 1);

    expect(next).toEqual({ maria: { displayNickname: 'Maria', points: 3 } });
    expect(next).not.toBe(initial);
    expect(next.maria).not.toBe(initial.maria);
    expect(initial.maria.points).toBe(2);
  });

  it('uses the accepted normalized display spelling for a new score', () => {
    expect(withNicknamePoints({}, '  JOA\u0303O  ', 2)).toEqual({
      joão: { displayNickname: 'JOÃO', points: 2 },
    });
  });
});
