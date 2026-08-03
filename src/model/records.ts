import { z } from 'zod';

const nonemptyStringSchema = z.string().min(1);
const nonnegativeSafeIntegerSchema = z
  .number()
  .int()
  .min(0)
  .max(Number.MAX_SAFE_INTEGER);

export function normalizeDisplayNickname(value: string): string {
  return value.normalize('NFC').trim().replace(/\s+/gu, ' ');
}

export const nicknameSchema = z
  .string()
  .transform(normalizeDisplayNickname)
  .pipe(z.string().min(1).max(24));

export function toCanonicalNicknameKey(value: string): string {
  return normalizeDisplayNickname(value).toLowerCase();
}

export const normalizedNicknameKeySchema = z.string().min(1).max(24).refine(
  (value) => value === toCanonicalNicknameKey(value),
  'Nickname key must be canonical',
);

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
  normalizedNickname: normalizedNicknameKeySchema,
  displayNickname: nicknameSchema,
  contentId: nonemptyStringSchema,
  contentText: nonemptyStringSchema,
};

function requireMatchingNicknameIdentity(
  value: { normalizedNickname: string; displayNickname: string },
  context: z.RefinementCtx,
): void {
  if (
    value.normalizedNickname !== toCanonicalNicknameKey(value.displayNickname)
  ) {
    context.addIssue({
      code: 'custom',
      path: ['normalizedNickname'],
      message: 'Normalized nickname must match the display nickname',
    });
  }
}

const terminalParticipationShape = {
  ...historyIdentityShape,
  recordType: z.literal('terminal-participation'),
  resultCopy: nonemptyStringSchema,
  pointsEarned: nonnegativeSafeIntegerSchema,
};

export const terminalParticipationRecordSchema = z.discriminatedUnion(
  'mainCategory',
  [
    z
      .object({
        ...terminalParticipationShape,
        mainCategory: z.literal('quiz'),
        terminalReason: z.enum([
          'objective-wrong',
          'objective-desist',
          'objective-exhausted',
          'both-minority',
          'both-five-first-votes',
          'both-desist',
          'both-exhausted',
        ]),
      })
      .strict(),
    z
      .object({
        ...terminalParticipationShape,
        mainCategory: z.literal('mission'),
        terminalReason: z.enum([
          'mission-success',
          'mission-failure',
          'challenge-success',
          'challenge-failure',
        ]),
      })
      .strict(),
    z
      .object({
        ...terminalParticipationShape,
        mainCategory: z.literal('prize'),
        terminalReason: z.literal('prize-delivered'),
      })
      .strict(),
  ],
).superRefine(requireMatchingNicknameIdentity);

const objectiveAnswerShape = {
  ...historyIdentityShape,
  recordType: z.literal('objective-answer'),
  chosenValue: nonemptyStringSchema,
};

export const objectiveAnswerRecordSchema = z
  .discriminatedUnion('result', [
    z
      .object({
        ...objectiveAnswerShape,
        result: z.literal('correct'),
        awardedPoints: z.literal(1),
      })
      .strict(),
    z
      .object({
        ...objectiveAnswerShape,
        result: z.literal('wrong'),
        awardedPoints: z.literal(0),
      })
      .strict(),
  ])
  .superRefine(requireMatchingNicknameIdentity);

const bothVoteShape = {
  ...historyIdentityShape,
  recordType: z.literal('both-vote'),
  chosenValue: nonemptyStringSchema,
  source: z.enum(['main', 'surprise']),
};

export const bothVoteRecordSchema = z
  .discriminatedUnion('result', [
    z
      .object({
        ...bothVoteShape,
        result: z.literal('majority'),
        awardedPoints: z.literal(1),
      })
      .strict(),
    z
      .object({
        ...bothVoteShape,
        result: z.literal('minority'),
        awardedPoints: z.literal(0),
      })
      .strict(),
  ])
  .superRefine(requireMatchingNicknameIdentity);

export const missionResultRecordSchema = z
  .object({
    ...historyIdentityShape,
    recordType: z.literal('mission-result'),
    result: z.enum(['success', 'failure']),
  })
  .strict()
  .superRefine(requireMatchingNicknameIdentity);

export const prizeResultRecordSchema = z
  .object({
    ...historyIdentityShape,
    recordType: z.literal('prize-result'),
    result: z.literal('delivered'),
  })
  .strict()
  .superRefine(requireMatchingNicknameIdentity);

const challengeAttemptShape = {
  ...historyIdentityShape,
  recordType: z.literal('challenge-attempt'),
  awardedPoints: z.literal(0),
};

export const challengeAttemptRecordSchema = z.discriminatedUnion('result', [
  z
    .object({
      ...challengeAttemptShape,
      result: z.literal('failure'),
    })
    .strict(),
  z
    .object({
      ...challengeAttemptShape,
      result: z.literal('success'),
      nextChallenge: challengeSnapshotSchema,
    })
    .strict(),
]).superRefine(requireMatchingNicknameIdentity);

export type ChallengeSnapshot = z.infer<typeof challengeSnapshotSchema>;
export type TerminalParticipationRecord = z.infer<
  typeof terminalParticipationRecordSchema
>;
export type ObjectiveAnswerRecord = z.infer<typeof objectiveAnswerRecordSchema>;
export type BothVoteRecord = z.infer<typeof bothVoteRecordSchema>;
export type MissionResultRecord = z.infer<typeof missionResultRecordSchema>;
export type PrizeResultRecord = z.infer<typeof prizeResultRecordSchema>;
export type ChallengeAttemptRecord = z.infer<typeof challengeAttemptRecordSchema>;
