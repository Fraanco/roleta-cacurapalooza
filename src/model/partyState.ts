import { z } from 'zod';

import {
  bothVoteRecordSchema,
  challengeAttemptRecordSchema,
  challengeSnapshotSchema,
  missionResultRecordSchema,
  nicknameSchema,
  normalizedNicknameKeySchema,
  objectiveAnswerRecordSchema,
  prizeResultRecordSchema,
  terminalParticipationRecordSchema,
  toCanonicalNicknameKey,
  type ChallengeSnapshot,
} from './records';

export {
  normalizeDisplayNickname,
  normalizedNicknameKeySchema,
  toCanonicalNicknameKey,
} from './records';

const nonnegativeSafeIntegerSchema = z
  .number()
  .int()
  .min(0)
  .max(Number.MAX_SAFE_INTEGER);

export const partyCategorySchema = z.enum(['quiz', 'mission', 'prize']);

const settingsSchema = z
  .object({
    enabledCategories: z.array(partyCategorySchema).min(1),
    surpriseEnabled: z.boolean(),
    reducedMotion: z.boolean(),
  })
  .strict()
  .superRefine(({ enabledCategories }, context) => {
    if (new Set(enabledCategories).size !== enabledCategories.length) {
      context.addIssue({
        code: 'custom',
        path: ['enabledCategories'],
        message: 'Enabled categories must be unique',
      });
    }
  });

const scoreSchema = z
  .object({
    displayNickname: nicknameSchema,
    points: nonnegativeSafeIntegerSchema,
  })
  .strict();

const scoresSchema = z
  .record(normalizedNicknameKeySchema, scoreSchema)
  .superRefine((scores, context) => {
    for (const [key, score] of Object.entries(scores)) {
      if (key !== toCanonicalNicknameKey(score.displayNickname)) {
        context.addIssue({
          code: 'custom',
          path: [key, 'displayNickname'],
          message: 'Score key must match the normalized display nickname',
        });
      }
    }
  });

const challengeStateSchema = z
  .object({
    current: challengeSnapshotSchema,
    attempts: z.array(challengeAttemptRecordSchema),
  })
  .strict();

const exportStatusSchema = z
  .object({
    confirmedAt: z.string().datetime({ offset: true }).nullable(),
    completedCount: nonnegativeSafeIntegerSchema,
  })
  .strict()
  .superRefine((status, context) => {
    if (status.confirmedAt === null && status.completedCount > 0) {
      context.addIssue({
        code: 'custom',
        path: ['completedCount'],
        message: 'Unconfirmed exports cannot include completed participations',
      });
    }
  });

export const partyStateSchema = z
  .object({
    schemaVersion: z.literal(1),
    settings: settingsSchema,
    completedParticipationCount: nonnegativeSafeIntegerSchema,
    participations: z.array(terminalParticipationRecordSchema),
    scores: scoresSchema,
    objectiveAnswers: z.array(objectiveAnswerRecordSchema),
    bothVotes: z.array(bothVoteRecordSchema),
    missionResults: z.array(missionResultRecordSchema),
    prizeResults: z.array(prizeResultRecordSchema),
    challenge: challengeStateSchema,
    exportStatus: exportStatusSchema,
  })
  .strict()
  .superRefine((state, context) => {
    let latestSuccessfulAttempt:
      | (typeof state.challenge.attempts)[number]
      | undefined;
    for (let index = state.challenge.attempts.length - 1; index >= 0; index -= 1) {
      const attempt = state.challenge.attempts[index];
      if (attempt.result === 'success') {
        latestSuccessfulAttempt = attempt;
        break;
      }
    }
    if (latestSuccessfulAttempt?.result === 'success') {
      const { current } = state.challenge;
      const { nextChallenge } = latestSuccessfulAttempt;
      if (
        current.id !== nextChallenge.id ||
        current.text !== nextChallenge.text ||
        current.author !== nextChallenge.author
      ) {
        context.addIssue({
          code: 'custom',
          path: ['challenge', 'current'],
          message: 'Current challenge must match the latest successful successor',
        });
      }
    }
    if (state.completedParticipationCount !== state.participations.length) {
      context.addIssue({
        code: 'custom',
        path: ['completedParticipationCount'],
        message: 'Completed count must equal terminal participation count',
      });
    }
    if (
      state.exportStatus.completedCount > state.completedParticipationCount
    ) {
      context.addIssue({
        code: 'custom',
        path: ['exportStatus', 'completedCount'],
        message: 'Export count cannot exceed completed participation count',
      });
    }
  });

export type PartyState = z.infer<typeof partyStateSchema>;
export type PartyCategory = z.infer<typeof partyCategorySchema>;

export function createDefaultPartyState(
  challengeSeed: ChallengeSnapshot,
): PartyState {
  return partyStateSchema.parse({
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
    challenge: {
      current: { ...challengeSeed },
      attempts: [],
    },
    exportStatus: {
      confirmedAt: null,
      completedCount: 0,
    },
  });
}
