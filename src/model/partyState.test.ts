import { describe, expect, it } from 'vitest';

import {
  createDefaultPartyState,
  partyStateSchema,
  type PartyState,
} from './partyState';

const challengeSeed = {
  id: 'challenge-initial',
  text: 'Conte uma história que ninguém conhece.',
  author: 'Cacurapalooza',
};

function validState(): PartyState {
  return createDefaultPartyState(challengeSeed);
}

describe('createDefaultPartyState', () => {
  it('creates the complete default snapshot around the injected challenge seed', () => {
    const state = createDefaultPartyState(challengeSeed);

    expect(state).toEqual({
      schemaVersion: 1,
      settings: {
        enabledCategories: ['quiz', 'mission', 'prize'],
        surpriseEnabled: true,
        reducedMotion: false,
      },
      completedParticipationCount: 0,
      participations: [],
      scores: {},
      objectiveAnswers: [],
      bothVotes: [],
      missionResults: [],
      prizeResults: [],
      challenge: { current: challengeSeed, attempts: [] },
      exportStatus: { confirmedAt: null, completedCount: 0 },
    });
    expect(state.challenge.current).not.toBe(challengeSeed);
  });
});

describe('partyStateSchema', () => {
  it.each([
    ['an unknown schema version', { ...validState(), schemaVersion: 2 }],
    ['an unknown top-level key', { ...validState(), extra: true }],
    [
      'an unknown nested key',
      {
        ...validState(),
        settings: { ...validState().settings, extra: true },
      },
    ],
    [
      'no enabled categories',
      {
        ...validState(),
        settings: { ...validState().settings, enabledCategories: [] },
      },
    ],
    [
      'duplicate enabled categories',
      {
        ...validState(),
        settings: {
          ...validState().settings,
          enabledCategories: ['quiz', 'quiz'],
        },
      },
    ],
    [
      'a malformed history record',
      { ...validState(), objectiveAnswers: [{ recordType: 'objective-answer' }] },
    ],
    [
      'an export count ahead of completed participation count',
      {
        ...validState(),
        exportStatus: { confirmedAt: null, completedCount: 1 },
      },
    ],
  ])('rejects %s', (_label, candidate) => {
    expect(partyStateSchema.safeParse(candidate).success).toBe(false);
  });

  it.each(['', 'a'.repeat(25)])(
    'rejects invalid display and normalized nickname %j',
    (nickname) => {
      const answer = {
        id: 'answer-1',
        createdAt: '2026-08-02T12:00:00.000Z',
        recordType: 'objective-answer' as const,
        normalizedNickname: nickname,
        displayNickname: nickname,
        contentId: 'quiz-franco-1',
        contentText: 'Qual é a cor favorita do Franco?',
        chosenValue: 'azul',
        result: 'correct' as const,
        awardedPoints: 1,
      };

      expect(
        partyStateSchema.safeParse({
          ...validState(),
          objectiveAnswers: [answer],
        }).success,
      ).toBe(false);
    },
  );

  it.each(['', 'a'.repeat(25)])(
    'rejects invalid normalized score key %j',
    (normalizedNickname) => {
      expect(
        partyStateSchema.safeParse({
          ...validState(),
          scores: {
            [normalizedNickname]: { displayNickname: 'João', points: 1 },
          },
        }).success,
      ).toBe(false);
    },
  );

  it.each([
    ['completed count', { completedParticipationCount: -1 }],
    ['completed count fraction', { completedParticipationCount: 0.5 }],
    [
      'score points',
      { scores: { franco: { displayNickname: 'Franco', points: -1 } } },
    ],
    [
      'unsafe score points',
      {
        scores: {
          franco: {
            displayNickname: 'Franco',
            points: Number.MAX_SAFE_INTEGER + 1,
          },
        },
      },
    ],
  ])('rejects invalid nonnegative safe integer %s', (_label, change) => {
    expect(
      partyStateSchema.safeParse({ ...validState(), ...change }).success,
    ).toBe(false);
  });

  it('accepts strict, complete history records', () => {
    const state = {
      ...validState(),
      completedParticipationCount: 1,
      participations: [
        {
          id: 'participation-1',
          createdAt: '2026-08-02T12:05:00.000Z',
          recordType: 'terminal-participation',
          normalizedNickname: 'joao',
          displayNickname: 'João',
          contentId: 'quiz-franco-1',
          contentText: 'Qual é a cor favorita do Franco?',
          mainCategory: 'quiz',
          terminalReason: 'objective-wrong',
          resultCopy: 'Boa tentativa — a próxima rodada já está te esperando!',
          pointsEarned: 0,
        },
      ],
      scores: { joao: { displayNickname: 'João', points: 0 } },
      objectiveAnswers: [
        {
          id: 'answer-1',
          createdAt: '2026-08-02T12:04:00.000Z',
          recordType: 'objective-answer',
          normalizedNickname: 'joao',
          displayNickname: 'João',
          contentId: 'quiz-franco-1',
          contentText: 'Qual é a cor favorita do Franco?',
          chosenValue: 'verde',
          result: 'wrong',
          awardedPoints: 0,
        },
      ],
      exportStatus: {
        confirmedAt: '2026-08-02T12:06:00.000Z',
        completedCount: 1,
      },
    };

    expect(partyStateSchema.parse(state)).toEqual(state);
  });
});
