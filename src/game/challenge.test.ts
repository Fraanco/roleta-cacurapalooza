import { describe, expect, it } from 'vitest';

import { eventContent } from '../content/eventContent';
import { createDefaultPartyState } from '../model/partyState';
import { completeChallenge, customChallengeTextSchema } from './challenge';

const createdAt = '2026-08-02T22:00:00.000Z';

function state() {
  return createDefaultPartyState(eventContent.initialChallenge);
}

function baseInput() {
  return {
    state: state(),
    nickname: '  JOA\u0303O ',
    attemptRecordId: 'attempt-1',
    terminalRecordId: 'terminal-1',
    createdAt,
    startingPoints: 0,
    currentPoints: 0,
  };
}

describe('customChallengeTextSchema', () => {
  it('normalizes surrounding whitespace and enforces 1-160 characters', () => {
    expect(customChallengeTextSchema.parse('  Faça um brinde!  ')).toBe('Faça um brinde!');
    expect(customChallengeTextSchema.safeParse('   ').success).toBe(false);
    expect(customChallengeTextSchema.safeParse('x'.repeat(161)).success).toBe(false);
  });
});

describe('completeChallenge', () => {
  it('atomically records failure and one mission terminal while retaining the current challenge', () => {
    const initial = state();
    const result = completeChallenge({ ...baseInput(), state: initial, result: 'failure' });

    expect(result.state.challenge.current).toEqual(initial.challenge.current);
    expect(result.state.challenge.attempts).toEqual([
      expect.objectContaining({
        id: 'attempt-1', result: 'failure', awardedPoints: 0,
        contentId: initial.challenge.current.id, contentText: initial.challenge.current.text,
      }),
    ]);
    expect(result.state.participations).toEqual([
      expect.objectContaining({
        id: 'terminal-1', terminalReason: 'challenge-failure', mainCategory: 'mission', pointsEarned: 0,
      }),
    ]);
    expect(result.state.completedParticipationCount).toBe(1);
    expect(result.state.scores.joão.points).toBe(0);
    expect(initial.challenge.attempts).toEqual([]);
  });

  it('carries points already earned in the participation without awarding Challenge points', () => {
    const result = completeChallenge({
      ...baseInput(), result: 'failure', startingPoints: 4, currentPoints: 6,
    });

    expect(result.state.challenge.attempts[0]).toMatchObject({ awardedPoints: 0 });
    expect(result.state.participations[0]).toMatchObject({ pointsEarned: 2 });
  });

  it('uses a suggested successor, authors it with the current display nickname, and updates current exactly', () => {
    const suggestion = eventContent.challengeSuggestions[0];
    const result = completeChallenge({
      ...baseInput(),
      result: 'success',
      nextChallenge: { source: 'suggested', id: suggestion.id, text: suggestion.text },
    });
    const expected = { id: suggestion.id, text: suggestion.text, author: 'JOÃO' };

    expect(result.state.challenge.current).toEqual(expected);
    expect(result.state.challenge.attempts).toEqual([
      expect.objectContaining({ result: 'success', awardedPoints: 0, nextChallenge: expected }),
    ]);
    expect(result.state.participations).toEqual([
      expect.objectContaining({ terminalReason: 'challenge-success', pointsEarned: 0 }),
    ]);
    expect(result.state.completedParticipationCount).toBe(1);
    expect(result.outcome).toMatchObject({ result: 'success', terminal: true, nextChallenge: expected });
  });

  it('accepts a validated custom successor and stores the trimmed text', () => {
    const result = completeChallenge({
      ...baseInput(),
      result: 'success',
      nextChallenge: { source: 'custom', id: 'challenge-custom-1', text: '  Faça uma pose de estátua.  ' },
    });
    expect(result.state.challenge.current).toEqual({
      id: 'challenge-custom-1', text: 'Faça uma pose de estátua.', author: 'JOÃO',
    });
  });

  it('rejects success without a successor and failure carrying one', () => {
    expect(() => completeChallenge({ ...baseInput(), result: 'success' } as Parameters<typeof completeChallenge>[0])).toThrow();
    expect(() => completeChallenge({
      ...baseInput(), result: 'failure',
      nextChallenge: { source: 'custom', id: 'unexpected', text: 'Não deveria existir.' },
    } as unknown as Parameters<typeof completeChallenge>[0])).toThrow();
  });

  it.each(['  ', 'x'.repeat(161)])('rejects invalid custom successor text %j', (text) => {
    expect(() => completeChallenge({
      ...baseInput(), result: 'success', nextChallenge: { source: 'custom', id: 'custom-invalid', text },
    })).toThrow();
  });
});
