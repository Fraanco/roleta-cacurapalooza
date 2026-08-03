import { z } from 'zod';

import { partyStateSchema, type PartyState } from '../model/partyState';
import type { ChallengeSnapshot } from '../model/records';
import { normalizeAndKeyNickname, withNicknamePoints } from './nickname';

const idSchema = z.string().min(1);
const instantSchema = z.string().datetime({ offset: true });
const pointSchema = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);

export const customChallengeTextSchema = z
  .string()
  .transform((text) => text.trim())
  .pipe(z.string().min(1).max(160));

const successorSchema = z
  .object({
    source: z.enum(['suggested', 'custom']),
    id: idSchema,
    text: customChallengeTextSchema,
  })
  .strict();

const commonActionShape = {
  nickname: z.string(),
  attemptRecordId: idSchema,
  terminalRecordId: idSchema,
  createdAt: instantSchema,
  startingPoints: pointSchema,
  currentPoints: pointSchema,
};

const actionSchema = z.discriminatedUnion('result', [
  z.object({ ...commonActionShape, result: z.literal('failure') }).strict(),
  z
    .object({
      ...commonActionShape,
      result: z.literal('success'),
      nextChallenge: successorSchema,
    })
    .strict(),
]);

type CommonChallengeInput = {
  state: PartyState;
  nickname: string;
  attemptRecordId: string;
  terminalRecordId: string;
  createdAt: string;
  startingPoints: number;
  currentPoints: number;
};

type CompleteChallengeInput = CommonChallengeInput &
  (
    | { result: 'failure'; nextChallenge?: never }
    | {
        result: 'success';
        nextChallenge: { source: 'suggested' | 'custom'; id: string; text: string };
      }
  );

type ChallengeOutcome = {
  terminal: true;
  result: 'success' | 'failure';
  resultCopy: string;
  nextChallenge?: ChallengeSnapshot;
};

export function completeChallenge(
  input: CompleteChallengeInput,
): { state: PartyState; outcome: ChallengeOutcome } {
  const state = partyStateSchema.parse(input.state);
  const action = actionSchema.parse({
    nickname: input.nickname,
    attemptRecordId: input.attemptRecordId,
    terminalRecordId: input.terminalRecordId,
    createdAt: input.createdAt,
    startingPoints: input.startingPoints,
    currentPoints: input.currentPoints,
    result: input.result,
    ...('nextChallenge' in input ? { nextChallenge: input.nextChallenge } : {}),
  });
  const nickname = normalizeAndKeyNickname(action.nickname, state.scores);
  if (action.currentPoints < action.startingPoints) {
    throw new RangeError('Current points cannot be below starting points');
  }
  const current = state.challenge.current;
  const nextChallenge: ChallengeSnapshot | undefined = action.result === 'success'
    ? {
        id: action.nextChallenge.id,
        text: action.nextChallenge.text,
        author: nickname.displayNickname,
      }
    : undefined;
  const attempt = action.result === 'success'
    ? {
        id: action.attemptRecordId,
        createdAt: action.createdAt,
        recordType: 'challenge-attempt' as const,
        ...nickname,
        contentId: current.id,
        contentText: current.text,
        result: 'success' as const,
        awardedPoints: 0 as const,
        nextChallenge: nextChallenge!,
      }
    : {
        id: action.attemptRecordId,
        createdAt: action.createdAt,
        recordType: 'challenge-attempt' as const,
        ...nickname,
        contentId: current.id,
        contentText: current.text,
        result: 'failure' as const,
        awardedPoints: 0 as const,
      };
  const resultCopy = action.result === 'success'
    ? 'Desafio cumprido e legado renovado. Você marcou a festa!'
    : 'Você encarou o desafio com coragem. A festa aplaude a tentativa!';
  const terminal = {
    id: action.terminalRecordId,
    createdAt: action.createdAt,
    recordType: 'terminal-participation' as const,
    ...nickname,
    contentId: current.id,
    contentText: current.text,
    mainCategory: 'mission' as const,
    terminalReason: action.result === 'success' ? 'challenge-success' as const : 'challenge-failure' as const,
    resultCopy,
    pointsEarned: action.currentPoints - action.startingPoints,
  };
  const nextState = partyStateSchema.parse({
    ...state,
    scores: withNicknamePoints(state.scores, action.nickname, 0),
    challenge: {
      current: nextChallenge ?? current,
      attempts: [...state.challenge.attempts, attempt],
    },
    participations: [...state.participations, terminal],
    completedParticipationCount: state.completedParticipationCount + 1,
  });

  return {
    state: nextState,
    outcome: {
      terminal: true,
      result: action.result,
      resultCopy,
      ...(nextChallenge ? { nextChallenge } : {}),
    },
  };
}
