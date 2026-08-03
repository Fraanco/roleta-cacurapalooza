import { z } from 'zod';

import { bothQuestionSchema, type BothQuestion } from '../content/eventContent';
import { partyStateSchema, type PartyState } from '../model/partyState';
import { drawUnseen, type DrawResult } from './draw';
import { normalizeAndKeyNickname, withNicknamePoints } from './nickname';

const idSchema = z.string().min(1);
const nonblankTextSchema = z.string().min(1).refine((text) => text.trim().length > 0);
const instantSchema = z.string().datetime({ offset: true });
const pointSchema = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const firstVoteCountSchema = pointSchema.max(5);

const minorityCopy = 'Como você é criativa, meu amor. Escolheu diferente da maioria';
const fiveFirstVotesCopy = 'Cinco estreias certeiras! Você fechou essa sequência em grande estilo.';
const terminalCopy = {
  desist: 'Você participou com personalidade — aplausos para a sua rodada!',
  exhausted: 'Você passou por todas as perguntas de Ambos. Que rodada incrível!',
} as const;

export type BothPercentage = { optionId: string; count: number; percentage: number };

function pointsEarned(startingPoints: number, resultingPoints: number): number {
  const starting = pointSchema.parse(startingPoints);
  const resulting = pointSchema.parse(resultingPoints);
  if (resulting < starting) {
    throw new RangeError('Resulting points cannot be below starting points');
  }
  return resulting - starting;
}

function percentagesFor(question: BothQuestion, chosenValues: readonly string[]): BothPercentage[] {
  const total = chosenValues.length;
  const counts = question.options.map(({ id }) => chosenValues.filter((value) => value === id).length);
  const percentages = counts.map((count) => Math.floor((count * 100) / total));
  let remainder = 100 - percentages.reduce((sum, percentage) => sum + percentage, 0);
  for (let index = 0; remainder > 0; index = (index + 1) % percentages.length) {
    percentages[index] += 1;
    remainder -= 1;
  }
  return question.options.map(({ id }, index) => ({ optionId: id, count: counts[index], percentage: percentages[index] }));
}

export function selectBothQuestion(
  questions: readonly BothQuestion[],
  seenIds: readonly string[],
  number: number,
): DrawResult<BothQuestion> {
  return drawUnseen(questions.map((question) => bothQuestionSchema.parse(question)), seenIds, number);
}

type VoteBothInput = {
  state: PartyState;
  nickname: string;
  question: BothQuestion;
  chosenOptionId: string;
  source: 'main' | 'surprise';
  voteRecordId: string;
  terminalRecordId?: string;
  createdAt: string;
  firstVoteSuccessCount: number;
  startingPoints: number;
  currentPoints: number;
};

type VoteOutcome = {
  kind: 'majority' | 'minority' | 'resume';
  voteResult: 'majority' | 'minority';
  terminal: boolean;
  awardedPoints: 0 | 1;
  firstVoteSuccessCount: number;
  percentages: BothPercentage[];
  resultCopy: string;
};

export function voteBothQuestion(input: VoteBothInput): { state: PartyState; outcome: VoteOutcome } {
  const state = partyStateSchema.parse(input.state);
  const question = bothQuestionSchema.parse(input.question);
  const chosenOptionId = idSchema.parse(input.chosenOptionId);
  const source = z.enum(['main', 'surprise']).parse(input.source);
  const voteRecordId = idSchema.parse(input.voteRecordId);
  const createdAt = instantSchema.parse(input.createdAt);
  const firstVoteSuccessCount = firstVoteCountSchema.parse(input.firstVoteSuccessCount);
  const startingPoints = pointSchema.parse(input.startingPoints);
  const currentPoints = pointSchema.parse(input.currentPoints);
  if (currentPoints < startingPoints) {
    throw new RangeError('Current points cannot be below starting points');
  }
  if (!question.options.some(({ id }) => id === chosenOptionId)) {
    throw new RangeError('Chosen option must belong to the Ambos question');
  }

  const priorValues = state.bothVotes
    .filter(({ contentId }) => contentId === question.id)
    .map(({ chosenValue }) => chosenValue);
  const optionIds = new Set(question.options.map(({ id }) => id));
  if (priorValues.some((value) => !optionIds.has(value))) {
    throw new RangeError('Historical vote must match a supplied question option');
  }
  const percentages = percentagesFor(question, [...priorValues, chosenOptionId]);
  const chosenCount = percentages.find(({ optionId }) => optionId === chosenOptionId)!.count;
  const voteResult = chosenCount === Math.max(...percentages.map(({ count }) => count)) ? 'majority' : 'minority';
  const awardedPoints = voteResult === 'majority' ? 1 as const : 0 as const;
  const nickname = normalizeAndKeyNickname(input.nickname, state.scores);
  const vote = {
    id: voteRecordId,
    createdAt,
    recordType: 'both-vote' as const,
    ...nickname,
    contentId: question.id,
    contentText: question.prompt,
    chosenValue: chosenOptionId,
    result: voteResult,
    source,
    awardedPoints,
  };
  const scores = withNicknamePoints(state.scores, input.nickname, awardedPoints);
  const bothVotes = [...state.bothVotes, vote];

  if (source === 'surprise') {
    return {
      state: partyStateSchema.parse({ ...state, scores, bothVotes }),
      outcome: {
        kind: 'resume',
        voteResult,
        terminal: false,
        awardedPoints,
        firstVoteSuccessCount,
        percentages,
        resultCopy: voteResult === 'majority' ? 'Você leu a festa direitinho!' : minorityCopy,
      },
    };
  }

  const nextFirstVoteSuccessCount =
    voteResult === 'majority' && priorValues.length === 0
      ? firstVoteSuccessCount + 1
      : firstVoteSuccessCount;
  const terminalReason = voteResult === 'minority'
    ? 'both-minority' as const
    : nextFirstVoteSuccessCount >= 5
      ? 'both-five-first-votes' as const
      : null;

  if (terminalReason === null) {
    return {
      state: partyStateSchema.parse({ ...state, scores, bothVotes }),
      outcome: {
        kind: 'majority',
        voteResult,
        terminal: false,
        awardedPoints,
        firstVoteSuccessCount: nextFirstVoteSuccessCount,
        percentages,
        resultCopy: 'Você escolheu com a maioria. Mais um ponto!',
      },
    };
  }

  const resultCopy = terminalReason === 'both-minority' ? minorityCopy : fiveFirstVotesCopy;
  const terminalRecordId = idSchema.parse(input.terminalRecordId);
  const terminal = {
    id: terminalRecordId,
    createdAt,
    recordType: 'terminal-participation' as const,
    ...nickname,
    contentId: question.id,
    contentText: question.prompt,
    mainCategory: 'quiz' as const,
    terminalReason,
    resultCopy,
    pointsEarned: pointsEarned(startingPoints, currentPoints + awardedPoints),
  };
  return {
    state: partyStateSchema.parse({
      ...state,
      scores,
      bothVotes,
      participations: [...state.participations, terminal],
      completedParticipationCount: state.completedParticipationCount + 1,
    }),
    outcome: {
      kind: voteResult,
      voteResult,
      terminal: true,
      awardedPoints,
      firstVoteSuccessCount: nextFirstVoteSuccessCount,
      percentages,
      resultCopy,
    },
  };
}

type TerminateBothInput = {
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

type TerminalBothResult = {
  state: PartyState;
  outcome: {
    kind: 'terminal';
    terminal: true;
    reason: 'both-desist' | 'both-exhausted';
    resultCopy: string;
  };
};

export function terminateBothQuiz(input: TerminateBothInput): TerminalBothResult {
  const state = partyStateSchema.parse(input.state);
  const reason = z.enum(['desist', 'exhausted']).parse(input.reason);
  const nickname = normalizeAndKeyNickname(input.nickname, state.scores);
  const contentId = idSchema.parse(input.contentId);
  const contentText = nonblankTextSchema.parse(input.contentText);
  const terminalRecordId = idSchema.parse(input.terminalRecordId);
  const createdAt = instantSchema.parse(input.createdAt);
  const earned = pointsEarned(input.startingPoints, input.currentPoints);
  const terminalReason = reason === 'desist' ? 'both-desist' as const : 'both-exhausted' as const;
  const resultCopy = terminalCopy[reason];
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
    pointsEarned: earned,
  };
  return {
    state: partyStateSchema.parse({
      ...state,
      scores: withNicknamePoints(state.scores, input.nickname, 0),
      participations: [...state.participations, terminal],
      completedParticipationCount: state.completedParticipationCount + 1,
    }),
    outcome: {
      kind: 'terminal',
      terminal: true,
      reason: terminalReason,
      resultCopy,
    },
  };
}
