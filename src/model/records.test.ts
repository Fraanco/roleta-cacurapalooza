import { describe, expect, it } from 'vitest';

import {
  bothVoteRecordSchema,
  challengeAttemptRecordSchema,
  missionResultRecordSchema,
  nicknameSchema,
  normalizeDisplayNickname,
  objectiveAnswerRecordSchema,
  prizeResultRecordSchema,
  terminalParticipationRecordSchema,
  toCanonicalNicknameKey,
} from './records';

const identity = {
  id: 'record-1',
  createdAt: '2026-08-02T18:00:00.000Z',
  normalizedNickname: 'joão',
  displayNickname: 'João',
  contentId: 'content-1',
  contentText: 'Conteúdo com acentos.',
};

const validRecords = [
  {
    ...identity,
    recordType: 'terminal-participation',
    mainCategory: 'quiz',
    terminalReason: 'objective-wrong',
    resultCopy: 'Boa tentativa!',
    pointsEarned: 0,
  },
  {
    ...identity,
    recordType: 'objective-answer',
    chosenValue: 'azul',
    result: 'wrong',
    awardedPoints: 0,
  },
  {
    ...identity,
    recordType: 'both-vote',
    chosenValue: 'festa',
    result: 'minority',
    source: 'main',
    awardedPoints: 0,
  },
  { ...identity, recordType: 'mission-result', result: 'success' },
  { ...identity, recordType: 'prize-result', result: 'delivered' },
  {
    ...identity,
    recordType: 'challenge-attempt',
    result: 'failure',
    awardedPoints: 0,
  },
];

const historySchemas = [
  terminalParticipationRecordSchema,
  objectiveAnswerRecordSchema,
  bothVoteRecordSchema,
  missionResultRecordSchema,
  prizeResultRecordSchema,
  challengeAttemptRecordSchema,
];

describe('nickname normalization', () => {
  it('normalizes display nicknames before applying the 1-24 character limit', () => {
    expect(normalizeDisplayNickname('  JOA\u0303O\t  DA  SILVA  ')).toBe(
      'JOÃO DA SILVA',
    );
    expect(nicknameSchema.parse(`  ${'a'.repeat(24)}  `)).toBe('a'.repeat(24));
    expect(nicknameSchema.safeParse(` ${'a'.repeat(25)} `).success).toBe(false);
    expect(nicknameSchema.safeParse(' \t\n ').success).toBe(false);
  });

  it('derives canonical keys from normalized display text with standard lowercase', () => {
    expect(toCanonicalNicknameKey('  JOA\u0303O  DA  SILVA ')).toBe(
      'joão da silva',
    );
  });
});

describe('history nickname identity', () => {
  it.each(historySchemas.map((schema, index) => [index, schema, validRecords[index]]))(
    'rejects noncanonical or mismatched identity in history schema %s',
    (_index, schema, record) => {
      expect(
        schema.safeParse({ ...record, normalizedNickname: 'joao' }).success,
      ).toBe(false);
      expect(
        schema.safeParse({ ...record, normalizedNickname: 'JOÃO' }).success,
      ).toBe(false);
      expect(
        schema.safeParse({ ...record, displayNickname: '   ' }).success,
      ).toBe(false);
    },
  );

  it.each(historySchemas.map((schema, index) => [index, schema, validRecords[index]]))(
    'accepts matching canonical identity in history schema %s',
    (_index, schema, record) => {
      expect(schema.safeParse(record).success).toBe(true);
    },
  );
});

describe('awarded point invariants', () => {
  it.each([
    ['correct', 0],
    ['wrong', 1],
  ])('rejects objective result %s with %s points', (result, awardedPoints) => {
    expect(
      objectiveAnswerRecordSchema.safeParse({
        ...identity,
        recordType: 'objective-answer',
        chosenValue: 'azul',
        result,
        awardedPoints,
      }).success,
    ).toBe(false);
  });

  it.each([
    ['correct', 1],
    ['wrong', 0],
  ])('accepts objective result %s with %s points', (result, awardedPoints) => {
    expect(
      objectiveAnswerRecordSchema.safeParse({
        ...identity,
        recordType: 'objective-answer',
        chosenValue: 'azul',
        result,
        awardedPoints,
      }).success,
    ).toBe(true);
  });

  it.each(['main', 'surprise'])('%s votes enforce majority/minority points', (source) => {
    const vote = {
      ...identity,
      recordType: 'both-vote',
      chosenValue: 'festa',
      source,
    };

    expect(
      bothVoteRecordSchema.safeParse({
        ...vote,
        result: 'majority',
        awardedPoints: 1,
      }).success,
    ).toBe(true);
    expect(
      bothVoteRecordSchema.safeParse({
        ...vote,
        result: 'minority',
        awardedPoints: 0,
      }).success,
    ).toBe(true);
    expect(
      bothVoteRecordSchema.safeParse({
        ...vote,
        result: 'majority',
        awardedPoints: 0,
      }).success,
    ).toBe(false);
    expect(
      bothVoteRecordSchema.safeParse({
        ...vote,
        result: 'minority',
        awardedPoints: 1,
      }).success,
    ).toBe(false);
  });
});
