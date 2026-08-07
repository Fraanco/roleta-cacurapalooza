import { describe, expect, it } from 'vitest';

import type { ObjectiveQuestion } from '../content/eventContent';
import { selectQuizRecord, shuffleObjectiveQuestion, shuffleOptions } from './quizPresentation';

const options = [
  { id: 'a', text: 'A' },
  { id: 'b', text: 'B' },
  { id: 'c', text: 'C' },
  { id: 'd', text: 'D' },
] as const;

describe('shuffleOptions', () => {
  it('uses Fisher-Yates deterministically and does not mutate the source', () => {
    const source = options.map((option) => ({ ...option }));
    const values = [0, 0.9, 0.9];
    let index = 0;

    expect(shuffleOptions(source, () => values[index++])).toEqual([
      { id: 'd', text: 'D' },
      { id: 'b', text: 'B' },
      { id: 'c', text: 'C' },
      { id: 'a', text: 'A' },
    ]);
    expect(source).toEqual(options);
  });

  it('preserves correctOptionId while moving the correct option', () => {
    const question: ObjectiveQuestion = {
      id: 'question-1', subject: 'franco', prompt: 'Pergunta?', explanation: 'Isso!',
      correctOptionId: 'a', options: options.map((option) => ({ ...option })),
    };

    const shuffled = shuffleObjectiveQuestion(question, () => 0);

    expect(shuffled.correctOptionId).toBe('a');
    expect(shuffled.options[3]).toEqual({ id: 'a', text: 'A' });
    expect(question.options[0]).toEqual({ id: 'a', text: 'A' });
  });
});

describe('selectQuizRecord', () => {
  it('returns no record when there are no completed quiz participations', () => {
    expect(selectQuizRecord([
      { mainCategory: 'mission', pointsEarned: 8, displayNickname: 'Bia' },
    ])).toBeNull();
  });

  it('keeps the first maximum quiz participation when there is a tie', () => {
    expect(selectQuizRecord([
      { mainCategory: 'quiz', pointsEarned: 2, displayNickname: 'Bia' },
      { mainCategory: 'mission', pointsEarned: 9, displayNickname: 'Lia' },
      { mainCategory: 'quiz', pointsEarned: 4, displayNickname: 'Ana' },
      { mainCategory: 'quiz', pointsEarned: 4, displayNickname: 'Caio' },
    ])).toEqual({ points: 4, displayNickname: 'Ana' });
  });
});
