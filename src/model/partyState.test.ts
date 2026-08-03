import { describe, expect, it } from 'vitest';

import {
  createDefaultPartyState,
  normalizedNicknameKeySchema,
  partyStateSchema,
  toCanonicalNicknameKey,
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

function validTerminalParticipation() {
  return {
    id: 'participation-1',
    createdAt: '2026-08-02T12:05:00.000Z',
    recordType: 'terminal-participation' as const,
    normalizedNickname: 'joao',
    displayNickname: 'Joao',
    contentId: 'quiz-franco-1',
    contentText: 'Qual é a cor favorita do Franco?',
    mainCategory: 'quiz' as const,
    terminalReason: 'objective-wrong' as const,
    resultCopy: 'Boa tentativa — a próxima rodada já está te esperando!',
    pointsEarned: 0,
  };
}

function validChallengeAttempt() {
  return {
    id: 'challenge-attempt-1',
    createdAt: '2026-08-02T12:10:00.000Z',
    recordType: 'challenge-attempt' as const,
    normalizedNickname: 'joão',
    displayNickname: 'João',
    contentId: challengeSeed.id,
    contentText: challengeSeed.text,
    awardedPoints: 0 as const,
  };
}

const nextChallenge = {
  id: 'challenge-next',
  text: 'Imite a risada de alguém da festa.',
  author: 'João',
};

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

  it('rejects an unconfirmed export status with a positive completed count', () => {
    expect(
      partyStateSchema.safeParse({
        ...validState(),
        completedParticipationCount: 1,
        participations: [validTerminalParticipation()],
        exportStatus: { confirmedAt: null, completedCount: 1 },
      }).success,
    ).toBe(false);
  });

  it('allows a confirmed export status at zero completed participations', () => {
    expect(
      partyStateSchema.safeParse({
        ...validState(),
        exportStatus: {
          confirmedAt: '2026-08-02T18:30:00.000Z',
          completedCount: 0,
        },
      }).success,
    ).toBe(true);
  });

  it.each([
    ['quiz', 'mission-success'],
    ['quiz', 'challenge-failure'],
    ['mission', 'objective-wrong'],
    ['mission', 'both-minority'],
    ['prize', 'mission-failure'],
    ['prize', 'challenge-success'],
  ])(
    'rejects terminal reason %s/%s category mismatch',
    (mainCategory, terminalReason) => {
      const participation = {
        ...validTerminalParticipation(),
        mainCategory,
        terminalReason,
      };

      expect(
        partyStateSchema.safeParse({
          ...validState(),
          completedParticipationCount: 1,
          participations: [participation],
        }).success,
      ).toBe(false);
    },
  );

  it.each([
    [
      'a completed count greater than terminal participations',
      { ...validState(), completedParticipationCount: 1 },
    ],
    [
      'more terminal participations than the completed count',
      { ...validState(), participations: [validTerminalParticipation()] },
    ],
  ])('rejects %s', (_label, candidate) => {
    expect(partyStateSchema.safeParse(candidate).success).toBe(false);
  });

  it('rejects a successful challenge attempt without its successor snapshot', () => {
    expect(
      partyStateSchema.safeParse({
        ...validState(),
        challenge: {
          ...validState().challenge,
          attempts: [{ ...validChallengeAttempt(), result: 'success' }],
        },
      }).success,
    ).toBe(false);
  });

  it('rejects a failed challenge attempt carrying a successor snapshot', () => {
    expect(
      partyStateSchema.safeParse({
        ...validState(),
        challenge: {
          ...validState().challenge,
          attempts: [
            {
              ...validChallengeAttempt(),
              result: 'failure',
              nextChallenge,
            },
          ],
        },
      }).success,
    ).toBe(false);
  });

  it('accepts result-discriminated challenge attempt snapshots', () => {
    const failure = { ...validChallengeAttempt(), result: 'failure' };
    const success = {
      ...validChallengeAttempt(),
      id: 'challenge-attempt-2',
      result: 'success',
      nextChallenge,
    };

    expect(
      partyStateSchema.safeParse({
        ...validState(),
        challenge: {
          current: nextChallenge,
          attempts: [failure, success],
        },
      }).success,
    ).toBe(true);
  });

  it('rejects unknown keys in a successful next challenge snapshot', () => {
    expect(
      partyStateSchema.safeParse({
        ...validState(),
        challenge: {
          ...validState().challenge,
          attempts: [
            {
              ...validChallengeAttempt(),
              result: 'success',
              nextChallenge: { ...nextChallenge, extra: true },
            },
          ],
        },
      }).success,
    ).toBe(false);
  });

  it('requires current challenge to equal the latest successful successor', () => {
    const firstSuccessor = nextChallenge;
    const latestSuccessor = {
      id: 'challenge-latest',
      text: 'Faça um brinde para a festa.',
      author: 'Maria',
    };
    const attempts = [
      {
        ...validChallengeAttempt(),
        result: 'success',
        nextChallenge: firstSuccessor,
      },
      {
        ...validChallengeAttempt(),
        id: 'challenge-attempt-2',
        result: 'success',
        nextChallenge: latestSuccessor,
      },
    ];

    expect(
      partyStateSchema.safeParse({
        ...validState(),
        challenge: { current: firstSuccessor, attempts },
      }).success,
    ).toBe(false);
    expect(
      partyStateSchema.safeParse({
        ...validState(),
        challenge: { current: latestSuccessor, attempts },
      }).success,
    ).toBe(true);
  });

  it('allows later failed attempts without changing the successful successor', () => {
    const attempts = [
      {
        ...validChallengeAttempt(),
        result: 'success',
        nextChallenge,
      },
      {
        ...validChallengeAttempt(),
        id: 'challenge-attempt-2',
        result: 'failure',
      },
    ];

    expect(
      partyStateSchema.safeParse({
        ...validState(),
        challenge: { current: nextChallenge, attempts },
      }).success,
    ).toBe(true);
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

  it('canonicalizes nickname keys with NFC, trimming, collapsed whitespace, and lowercase accents', () => {
    expect(toCanonicalNicknameKey('  JOÃO\tDA\nSILVA  ')).toBe(
      'joão da silva',
    );
    expect(toCanonicalNicknameKey('JOA\u0303O')).toBe('joão');
    expect(normalizedNicknameKeySchema.safeParse('joão da silva').success).toBe(
      true,
    );
    expect(normalizedNicknameKeySchema.safeParse(' João  da Silva ').success).toBe(
      false,
    );
  });

  it.each([
    ['a noncanonical key', 'JOÃO', 'João'],
    ['a key that mismatches its display nickname', 'maria', 'Ana'],
    ['an accent-stripped mismatch', 'joao', 'João'],
  ])('rejects scores with %s', (_label, key, displayNickname) => {
    expect(
      partyStateSchema.safeParse({
        ...validState(),
        scores: { [key]: { displayNickname, points: 1 } },
      }).success,
    ).toBe(false);
  });

  it('accepts a canonical score key matching the normalized display nickname', () => {
    expect(
      partyStateSchema.parse({
        ...validState(),
        scores: {
          'joão da silva': {
            displayNickname: '  JOA\u0303O   DA SILVA  ',
            points: 1,
          },
        },
      }).scores['joão da silva'].displayNickname,
    ).toBe('JOÃO DA SILVA');
  });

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
      participations: [validTerminalParticipation()],
      scores: { 'joão': { displayNickname: 'João', points: 0 } },
      objectiveAnswers: [
        {
          id: 'answer-1',
          createdAt: '2026-08-02T12:04:00.000Z',
          recordType: 'objective-answer',
          normalizedNickname: 'joão',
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
