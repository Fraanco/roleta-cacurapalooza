import { describe, expect, it } from 'vitest';

import { eventContent } from '../content/eventContent';
import { createDefaultPartyState, partyStateSchema } from '../model/partyState';
import {
  answerObjectiveQuestion,
  selectObjectiveQuestion,
  terminateObjectiveQuiz,
} from './objectiveQuiz';

const question = eventContent.objectiveQuestions[0];
const createdAt = '2026-08-02T20:00:00.000Z';

function state() {
  return createDefaultPartyState(eventContent.initialChallenge);
}

describe('objective Quiz selection', () => {
  it('filters seen question IDs and reports explicit exhaustion', () => {
    const questions = eventContent.objectiveQuestions.filter(({ subject }) => subject === 'franco');
    expect(selectObjectiveQuestion(questions, questions.slice(0, -1).map(({ id }) => id), 0)).toEqual({
      status: 'selected',
      value: questions.at(-1),
    });
    expect(selectObjectiveQuestion(questions, questions.map(({ id }) => id), 0)).toEqual({
      status: 'exhausted',
    });
  });
});

describe('answerObjectiveQuestion', () => {
  it('appends a correct record, awards one point, and remains nonterminal', () => {
    const initial = state();
    const result = answerObjectiveQuestion({
      state: initial,
      nickname: '  JOA\u0303O ',
      question,
      chosenOptionId: question.correctOptionId,
      answerRecordId: 'answer-1',
      createdAt,
      startingPoints: 0,
      currentPoints: 0,
    });

    expect(result.outcome).toMatchObject({ kind: 'correct', terminal: false, awardedPoints: 1 });
    expect(result.state.objectiveAnswers).toEqual([
      expect.objectContaining({
        id: 'answer-1',
        normalizedNickname: 'joão',
        displayNickname: 'JOÃO',
        contentId: question.id,
        contentText: question.prompt,
        chosenValue: question.correctOptionId,
        result: 'correct',
        awardedPoints: 1,
      }),
    ]);
    expect(result.state.scores.joão.points).toBe(1);
    expect(result.state.participations).toEqual([]);
    expect(result.state.completedParticipationCount).toBe(0);
    expect(initial).toEqual(state());
    expect(result.state).not.toBe(initial);
  });

  it('preserves the first accepted display spelling in a repeat nickname record', () => {
    const initial = partyStateSchema.parse({
      ...state(),
      scores: { bia: { displayNickname: 'Bia', points: 3 } },
    });
    const result = answerObjectiveQuestion({
      state: initial, nickname: 'BIA', question, chosenOptionId: question.correctOptionId,
      answerRecordId: 'answer-repeat', createdAt, startingPoints: 3, currentPoints: 3,
    });

    expect(result.state.objectiveAnswers[0].displayNickname).toBe('Bia');
    expect(result.state.scores.bia.displayNickname).toBe('Bia');
  });

  it('appends a wrong answer plus exactly one terminal record and increments the count', () => {
    const initial = state();
    const result = answerObjectiveQuestion({
      state: initial,
      nickname: 'Maria',
      question,
      chosenOptionId: question.options.find(({ id }) => id !== question.correctOptionId)!.id,
      answerRecordId: 'answer-wrong',
      terminalRecordId: 'terminal-wrong',
      createdAt,
      startingPoints: 4,
      currentPoints: 6,
    });

    expect(result.state.objectiveAnswers).toHaveLength(1);
    expect(result.state.objectiveAnswers[0]).toMatchObject({ result: 'wrong', awardedPoints: 0 });
    expect(result.state.participations).toHaveLength(1);
    expect(result.state.participations[0]).toMatchObject({
      id: 'terminal-wrong',
      terminalReason: 'objective-wrong',
      pointsEarned: 2,
    });
    expect(result.state.completedParticipationCount).toBe(1);
    expect(result.outcome.resultCopy.toLowerCase()).not.toMatch(/perdeu|erro|ruim/u);
    expect(result.outcome.terminal).toBe(true);
    expect(initial.objectiveAnswers).toEqual([]);
  });

  it('strictly rejects malformed questions and option IDs outside the question', () => {
    expect(() =>
      answerObjectiveQuestion({
        state: state(), nickname: 'Ana', question: { ...question, extra: true } as typeof question,
        chosenOptionId: question.correctOptionId, answerRecordId: 'a', terminalRecordId: 't', createdAt,
        startingPoints: 0, currentPoints: 0,
      }),
    ).toThrow();
    expect(() =>
      answerObjectiveQuestion({
        state: state(), nickname: 'Ana', question, chosenOptionId: 'missing', answerRecordId: 'a',
        terminalRecordId: 't', createdAt, startingPoints: 0, currentPoints: 0,
      }),
    ).toThrow();
  });

  it('does not validate an optional terminal ID on a correct nonterminal answer', () => {
    expect(() => answerObjectiveQuestion({
      state: state(), nickname: 'Ana', question, chosenOptionId: question.correctOptionId,
      answerRecordId: 'answer-correct', terminalRecordId: '', createdAt,
      startingPoints: 0, currentPoints: 0,
    })).not.toThrow();
  });

  it('requires a terminal ID when an objective answer is wrong', () => {
    expect(() => answerObjectiveQuestion({
      state: state(), nickname: 'Ana', question,
      chosenOptionId: question.options.find(({ id }) => id !== question.correctOptionId)!.id,
      answerRecordId: 'answer-wrong-no-terminal', createdAt,
      startingPoints: 0, currentPoints: 0,
    })).toThrow();
  });
});

describe('terminateObjectiveQuiz', () => {
  it.each([
    ['desist', 'objective-desist'],
    ['exhausted', 'objective-exhausted'],
  ] as const)('records %s with no fabricated answer and one positive terminal result', (reason, terminalReason) => {
    const initial = state();
    const result = terminateObjectiveQuiz({
      state: initial,
      nickname: 'Bia',
      reason,
      contentId: reason === 'desist' ? question.id : 'objective-pool-exhausted',
      contentText: reason === 'desist' ? question.prompt : 'Todas as perguntas foram respondidas.',
      terminalRecordId: `terminal-${reason}`,
      createdAt,
      startingPoints: 2,
      currentPoints: 5,
    });

    expect(result.state.objectiveAnswers).toEqual([]);
    expect(result.state.participations).toEqual([
      expect.objectContaining({ terminalReason, pointsEarned: 3 }),
    ]);
    expect(result.state.completedParticipationCount).toBe(1);
    expect(result.outcome.resultCopy.trim()).not.toBe('');
    expect(result.outcome.resultCopy.toLowerCase()).not.toMatch(/perdeu|fracasso|ruim/u);
    expect(initial.participations).toEqual([]);
  });
});
