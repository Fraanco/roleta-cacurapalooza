import { z } from 'zod';

const nonemptyStringSchema = z.string().min(1);
const nonnegativeSafeIntegerSchema = z
  .number()
  .int()
  .min(0)
  .max(Number.MAX_SAFE_INTEGER);

export const nicknameSchema = z.string().min(1).max(24);

export const challengeSnapshotSchema = z
  .object({
    id: nonemptyStringSchema,
    text: z.string().min(1).max(160),
    author: nicknameSchema,
  })
  .strict();

const historyIdentityShape = {
  id: nonemptyStringSchema,
  createdAt: z.string().datetime({ offset: true }),
  normalizedNickname: nicknameSchema,
  displayNickname: nicknameSchema,
  contentId: nonemptyStringSchema,
  contentText: nonemptyStringSchema,
};

export const terminalParticipationRecordSchema = z
  .object({
    ...historyIdentityShape,
    recordType: z.literal('terminal-participation'),
    mainCategory: z.enum(['quiz', 'mission', 'prize']),
    terminalReason: z.enum([
      'objective-wrong',
      'objective-desist',
      'objective-exhausted',
      'both-minority',
      'both-five-first-votes',
      'both-desist',
      'both-exhausted',
      'mission-success',
      'mission-failure',
      'prize-delivered',
      'challenge-success',
      'challenge-failure',
    ]),
    resultCopy: nonemptyStringSchema,
    pointsEarned: nonnegativeSafeIntegerSchema,
  })
  .strict();

export const objectiveAnswerRecordSchema = z
  .object({
    ...historyIdentityShape,
    recordType: z.literal('objective-answer'),
    chosenValue: nonemptyStringSchema,
    result: z.enum(['correct', 'wrong']),
    awardedPoints: nonnegativeSafeIntegerSchema,
  })
  .strict();

export const bothVoteRecordSchema = z
  .object({
    ...historyIdentityShape,
    recordType: z.literal('both-vote'),
    chosenValue: nonemptyStringSchema,
    result: z.enum(['majority', 'minority']),
    source: z.enum(['main', 'surprise']),
    awardedPoints: nonnegativeSafeIntegerSchema,
  })
  .strict();

export const missionResultRecordSchema = z
  .object({
    ...historyIdentityShape,
    recordType: z.literal('mission-result'),
    result: z.enum(['success', 'failure']),
  })
  .strict();

export const prizeResultRecordSchema = z
  .object({
    ...historyIdentityShape,
    recordType: z.literal('prize-result'),
    result: z.literal('delivered'),
  })
  .strict();

export const challengeAttemptRecordSchema = z
  .object({
    ...historyIdentityShape,
    recordType: z.literal('challenge-attempt'),
    result: z.enum(['success', 'failure']),
    awardedPoints: z.literal(0),
  })
  .strict();

export type ChallengeSnapshot = z.infer<typeof challengeSnapshotSchema>;
export type TerminalParticipationRecord = z.infer<
  typeof terminalParticipationRecordSchema
>;
export type ObjectiveAnswerRecord = z.infer<typeof objectiveAnswerRecordSchema>;
export type BothVoteRecord = z.infer<typeof bothVoteRecordSchema>;
export type MissionResultRecord = z.infer<typeof missionResultRecordSchema>;
export type PrizeResultRecord = z.infer<typeof prizeResultRecordSchema>;
export type ChallengeAttemptRecord = z.infer<typeof challengeAttemptRecordSchema>;
