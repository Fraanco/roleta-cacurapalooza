import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { QuizScoreBar } from './QuizScoreBar';

describe('QuizScoreBar', () => {
  it('shows no historical record before anyone finishes a quiz', () => {
    render(<QuizScoreBar startingPoints={3} currentPoints={3} historicalRecord={null} />);
    expect(screen.getByText('Você: 0')).toBeInTheDocument();
    expect(screen.getByText('Recorde: —')).toBeInTheDocument();
  });

  it('announces a new record on the first positive point without history', () => {
    render(<QuizScoreBar startingPoints={3} currentPoints={4} historicalRecord={null} />);
    expect(screen.getByText('Novo recorde!')).toBeInTheDocument();
  });

  it('shows the historical record until the current game exceeds it', () => {
    const { rerender } = render(<QuizScoreBar startingPoints={10} currentPoints={12}
      historicalRecord={{ points: 2, displayNickname: 'Ana' }} />);
    expect(screen.getByText('Recorde: 2 · Ana')).toBeInTheDocument();

    rerender(<QuizScoreBar startingPoints={10} currentPoints={13}
      historicalRecord={{ points: 2, displayNickname: 'Ana' }} highlight />);
    expect(screen.getByText('Novo recorde!')).toBeInTheDocument();
    expect(screen.getByTestId('quiz-current-score')).toHaveAttribute('data-highlight', 'true');
  });
});
