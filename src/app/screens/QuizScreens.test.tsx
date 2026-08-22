import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
  it('lights the selected objective answer green when correct and red when wrong', async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const question = eventContent.objectiveQuestions[0];
    const quiz = {
      type: 'objective-quiz', phase: 'question', subject: question.subject,
      question, ...context,
    } as Extract<PartyFlowScreen, { type: 'objective-quiz' }>;
    const onAnswer = vi.fn();
    render(<ObjectiveQuizScreen screen={quiz} onAnswer={onAnswer} onDesist={vi.fn()} busy={false} />);

    const correctOption = screen.getByRole('button', { name: question.options.find(({ id }) => id === question.correctOptionId)!.text });
    const wrongOption = screen.getByRole('button', { name: question.options.find(({ id }) => id !== question.correctOptionId)!.text });
    await user.click(correctOption);
    expect(correctOption).toHaveAttribute('data-feedback', 'correct');
    expect(wrongOption).not.toHaveAttribute('data-feedback');
    expect(onAnswer).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(899));
    expect(onAnswer).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onAnswer).toHaveBeenCalledWith(question.correctOptionId);
  });

  it('renders objective questions without immediate correctness feedback or record', () => {
    const question = eventContent.objectiveQuestions[0];
    const quiz = {
      type: 'objective-quiz', phase: 'question', subject: question.subject,
      question, ...context,
    } as Extract<PartyFlowScreen, { type: 'objective-quiz' }>;
    render(<ObjectiveQuizScreen screen={quiz} onAnswer={vi.fn()} onDesist={vi.fn()} busy={false} />);

    expect(screen.queryByTestId('quiz-score-bar')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('answer-card')).toHaveLength(question.options.length);
  });

  it('does not show the participant record in either phase of Ambos', () => {
    const question = eventContent.bothQuestions[0];
    const questionScreen = {
      type: 'both-quiz', phase: 'question', question, ...context,
    } as Extract<PartyFlowScreen, { type: 'both-quiz' }>;
    const { rerender } = render(<BothQuizScreen screen={questionScreen}
      onVote={vi.fn()} onContinue={vi.fn()} onDesist={vi.fn()} busy={false} />);
    expect(screen.queryByTestId('quiz-score-bar')).not.toBeInTheDocument();

    const resultScreen = {
      ...questionScreen, phase: 'result', percentages: question.options.map(({ id }, index) => ({
        optionId: id, count: 1, percentage: index === 0 ? 50 : 50,
      })), resultCopy: 'Resultado', terminal: false,
    } as Extract<PartyFlowScreen, { type: 'both-quiz' }>;
    rerender(<BothQuizScreen screen={resultScreen}
      onVote={vi.fn()} onContinue={vi.fn()} onDesist={vi.fn()} busy={false} />);
    expect(screen.queryByTestId('quiz-score-bar')).not.toBeInTheDocument();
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
