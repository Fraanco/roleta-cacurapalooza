import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { eventContent } from '../../content/eventContent';
import type { PartyCategory } from '../../model/partyState';
import type { PartyFlowScreen } from '../usePartyFlow';
import { BothQuizScreen } from './BothQuizScreen';
import { ObjectiveQuizScreen } from './ObjectiveQuizScreen';
import { SurpriseScreen } from './SurpriseScreen';

const context = {
  nickname: 'Bia', startingPoints: 4, currentPoints: 5,
  seenObjectiveIds: [], seenBothIds: [], mainFirstVoteCount: 0,
  surpriseQuestionId: null, enabledCategories: ['quiz', 'mission', 'prize'] as PartyCategory[],
  historicalQuizRecord: { points: 2, displayNickname: 'Ana' },
};

describe('quiz screens', () => {
  it('blocks objective answers and highlights the score during correct feedback', () => {
    const question = eventContent.objectiveQuestions[0];
    const quiz = {
      type: 'objective-quiz', phase: 'correct-feedback', subject: question.subject,
      question, continuation: { kind: 'celebration', resultCopy: 'Fim' }, ...context,
    } as Extract<PartyFlowScreen, { type: 'objective-quiz' }>;
    render(<ObjectiveQuizScreen screen={quiz} onAnswer={vi.fn()} onDesist={vi.fn()} busy={false} />);

    expect(screen.getByRole('status')).toHaveTextContent('ACERTOU!');
    expect(screen.getByTestId('quiz-current-score')).toHaveAttribute('data-highlight', 'true');
    screen.getAllByTestId('answer-card').forEach((button) => expect(button).toBeDisabled());
    expect(screen.queryByRole('button', { name: 'Desistir' })).not.toBeInTheDocument();
  });

  it('shows the score bar in both phases of Ambos', () => {
    const question = eventContent.bothQuestions[0];
    const questionScreen = {
      type: 'both-quiz', phase: 'question', question, ...context,
    } as Extract<PartyFlowScreen, { type: 'both-quiz' }>;
    const { rerender } = render(<BothQuizScreen screen={questionScreen}
      onVote={vi.fn()} onContinue={vi.fn()} onDesist={vi.fn()} busy={false} />);
    expect(screen.getByTestId('quiz-score-bar')).toBeInTheDocument();

    const resultScreen = {
      ...questionScreen, phase: 'result', percentages: question.options.map(({ id }, index) => ({
        optionId: id, count: 1, percentage: index === 0 ? 50 : 50,
      })), resultCopy: 'Resultado', terminal: false,
    } as Extract<PartyFlowScreen, { type: 'both-quiz' }>;
    rerender(<BothQuizScreen screen={resultScreen}
      onVote={vi.fn()} onContinue={vi.fn()} onDesist={vi.fn()} busy={false} />);
    expect(screen.getByTestId('quiz-score-bar')).toBeInTheDocument();
  });

  it('does not show the game score bar during a surprise question', () => {
    const surprise = {
      type: 'surprise', phase: 'question', category: 'quiz',
      question: eventContent.bothQuestions[0], ...context,
    } as Extract<PartyFlowScreen, { type: 'surprise' }>;
    render(<SurpriseScreen screen={surprise} onVote={vi.fn()} onResume={vi.fn()} busy={false} />);
    expect(screen.queryByTestId('quiz-score-bar')).not.toBeInTheDocument();
  });
});
