import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { PartyCategory } from '../../model/partyState';
import type { PartyFlowScreen } from '../usePartyFlow';
import { WheelScreen } from './WheelScreen';

const context = {
  nickname: 'Bia', startingPoints: 0, currentPoints: 0,
  seenObjectiveIds: [], seenBothIds: [], mainFirstVoteCount: 0,
  surpriseQuestionId: null, historicalQuizRecord: null,
};

describe('WheelScreen', () => {
  it('keeps the pointer outside the rotating disc and labels only active slices', () => {
    const wheel = {
      type: 'wheel', phase: 'ready', enabledCategories: ['quiz', 'mission'], ...context,
    } as Extract<PartyFlowScreen, { type: 'wheel' }>;
    render(<WheelScreen screen={wheel} onSpin={vi.fn()} onOpen={vi.fn()} busy={false} />);

    const visual = screen.getByTestId('wheel-visual');
    const pointer = screen.getByTestId('wheel-pointer');
    const disc = screen.getByTestId('wheel-disc');
    expect(pointer.parentElement).toBe(visual);
    expect(disc.parentElement).toBe(visual);
    expect(disc).not.toContainElement(pointer);
    expect(screen.getByTestId('wheel-label-quiz')).toHaveTextContent('Quiz');
    expect(screen.getByTestId('wheel-label-mission')).toHaveTextContent('Missão');
    expect(screen.queryByTestId('wheel-label-prize')).not.toBeInTheDocument();
  });

  it('uses the same selected angle while spinning and revealed', () => {
    const base = {
      type: 'wheel' as const, category: 'quiz' as const,
      enabledCategories: ['prize', 'quiz', 'mission'] as PartyCategory[], ...context,
    };
    const { rerender } = render(<WheelScreen
      screen={{ ...base, phase: 'spinning', surpriseQuestion: null } as Extract<PartyFlowScreen, { type: 'wheel' }>}
      onSpin={vi.fn()} onOpen={vi.fn()} busy={false} />);
    const disc = screen.getByTestId('wheel-disc');
    expect(disc.style.getPropertyValue('--wheel-end-angle')).toBe('1320deg');

    rerender(<WheelScreen
      screen={{ ...base, phase: 'revealed' } as Extract<PartyFlowScreen, { type: 'wheel' }>}
      onSpin={vi.fn()} onOpen={vi.fn()} busy={false} />);
    expect(screen.getByTestId('wheel-disc').style.getPropertyValue('--wheel-end-angle')).toBe('1320deg');
    expect(screen.getByTestId('wheel-disc')).toHaveAttribute('data-reduced-angle', '-120');
  });
});
