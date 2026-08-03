import { z } from 'zod';

import { objectiveQuestionSchema, type ObjectiveQuestion } from '../content/eventContent';
import { partyStateSchema, type PartyState } from '../model/partyState';
import { drawUnseen, type DrawResult } from './draw';
import { normalizeAndKeyNickname, withNicknamePoints } from './nickname';

const idSchema = z.string().min(1);
const instantSchema = z.string().datetime({ offset: true });

const terminalCopy = {
  wrong: 'Que palpite criativo! Você já deixou sua marca nesta rodada.',
  desist: 'Você foi longe e fez bonito — sua rodada merece aplausos!',
  exhausted: 'Você respondeu tudo que apareceu. Arrasou demais!',
} as const;

function participationPoints(startingPoints: number, currentPoints: number): number {
  if (
    !Number.isSafeInteger(startingPoints) ||
    !Number.isSafeInteger(currentPoints) ||
    startingPoints < 0 ||
    currentPoints < startingPoints
  ) {
    throw new RangeError('Current points must be a safe integer at least equal to starting points');
  }
  return currentPoints - startingPoints;
}

export function selectObjectiveQuestion(
  questions: readonly ObjectiveQuestion[],
  seenIds: readonly string[],
  number: number,
): DrawResult<ObjectiveQuestion> {
  const validated = questions.map((question) => objectiveQuestionSchema.parse(question));
  return drawUnseen(validated, seenIds, number);
}

type ObjectiveOutcome =
  | { kind: 'correct'; terminal: false; awardedPoints: 1; resultCopy: string }
  | {
      kind: 'terminal';
      terminal: true;
      reason: 'objective-wrong' | 'objective-desist' | 'objective-exhausted';
      resultCopy: string;
    };

type ObjectiveTransition = { state: PartyState; outcome: ObjectiveOutcome };

type AnswerObjectiveInput = {
  state: PartyState;
  nickname: string;
  question: ObjectiveQuestion;
  chosenOptionId: string;
  answerRecordId: string;
  terminalRecordId?: string;
  createdAt: string;
  startingPoints: number;
  currentPoints: number;
};

export function answerObjectiveQuestion(input: AnswerObjectiveInput): ObjectiveTransition {
  const state = partyStateSchema.parse(input.state);
  const question = objectiveQuestionSchema.parse(input.question);
  const chosenOptionId = idSchema.parse(input.chosenOptionId);
  const answerRecordId = idSchema.parse(input.answerRecordId);
  const createdAt = instantSchema.parse(input.createdAt);
  participationPoints(input.startingPoints, input.currentPoints);
  if (!question.options.some(({ id }) => id === chosenOptionId)) {
    throw new RangeError('Chosen option must belong to the objective question');
  }

  const nickname = normalizeAndKeyNickname(input.nickname, state.scores);
  const correct = chosenOptionId === question.correctOptionId;
  const answer = {
    id: answerRecordId,
    createdAt,
    recordType: 'objective-answer' as const,
    ...nickname,
    contentId: question.id,
    contentText: question.prompt,
    chosenValue: chosenOptionId,
    ...(correct
      ? { result: 'correct' as const, awardedPoints: 1 as const }
      : { result: 'wrong' as const, awardedPoints: 0 as const }),
  };

  if (correct) {
    return {
      state: partyStateSchema.parse({
        ...state,
        scores: withNicknamePoints(state.scores, input.nickname, 1),
        objectiveAnswers: [...state.objectiveAnswers, answer],
      }),
      outcome: {
        kind: 'correct',
        terminal: false,
        awardedPoints: 1,
        resultCopy: question.explanation,
      },
    };
  }

  const resultCopy = terminalCopy.wrong;
  const terminalRecordId = idSchema.parse(input.terminalRecordId);
  const terminal = {
    id: terminalRecordId,
    createdAt,
    recordType: 'terminal-participation' as const,
    ...nickname,
    contentId: question.id,
    contentText: question.prompt,
    mainCategory: 'quiz' as const,
    terminalReason: 'objective-wrong' as const,
    resultCopy,
    pointsEarned: participationPoints(input.startingPoints, input.currentPoints),
  };
  return {
    state: partyStateSchema.parse({
      ...state,
      scores: withNicknamePoints(state.scores, input.nickname, 0),
      objectiveAnswers: [...state.objectiveAnswers, answer],
      participations: [...state.participations, terminal],
      completedParticipationCount: state.completedParticipationCount + 1,
    }),
    outcome: { kind: 'terminal', terminal: true, reason: 'objective-wrong', resultCopy },
  };
}

type TerminateObjectiveInput = {
  state: PartyState;
  nickname: string;
  reason: 'desist' | 'exhausted';
  contentId: string;
  contentText: string;
  terminalRecordId: string;
  createdAt: string;
  startingPoints: number;
  currentPoints: number;
};

export function terminateObjectiveQuiz(input: TerminateObjectiveInput): ObjectiveTransition {
  const state = partyStateSchema.parse(input.state);
  const nickname = normalizeAndKeyNickname(input.nickname, state.scores);
  const contentId = idSchema.parse(input.contentId);
  const contentText = z.string().min(1).refine((text) => text.trim().length > 0).parse(input.contentText);
  const terminalRecordId = idSchema.parse(input.terminalRecordId);
  const createdAt = instantSchema.parse(input.createdAt);
  const pointsEarned = participationPoints(input.startingPoints, input.currentPoints);
  const terminalReason = input.reason === 'desist' ? 'objective-desist' : 'objective-exhausted';
  const resultCopy = terminalCopy[input.reason];
  const terminal = {
    id: terminalRecordId,
    createdAt,
    recordType: 'terminal-participation' as const,
    ...nickname,
    contentId,
    contentText,
    mainCategory: 'quiz' as const,
    terminalReason,
    resultCopy,
    pointsEarned,
  };

  return {
    state: partyStateSchema.parse({
      ...state,
      scores: withNicknamePoints(state.scores, input.nickname, 0),
      participations: [...state.participations, terminal],
      completedParticipationCount: state.completedParticipationCount + 1,
    }),
    outcome: { kind: 'terminal', terminal: true, reason: terminalReason, resultCopy },
  };
}
