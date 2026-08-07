import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { eventContent } from '../../content/eventContent';
import { createDefaultPartyState, partyStateSchema } from '../../model/partyState';
import { App, type AppRepository } from '../App';
import { SpectacleFrame } from './SpectacleFrame';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('SpectacleFrame', () => {
  it('renders the official logo and lets Skip finish only the current timed sequence', async () => {
    const user = userEvent.setup();
    const complete = vi.fn();
    render(<SpectacleFrame sequenceKey="wheel-reveal" variant="reveal" onSequenceComplete={complete}>
      <p>Prêmio já fixado</p>
    </SpectacleFrame>);

    expect(screen.getByTestId('spectacle-frame')).toHaveAttribute('data-motion', 'full');
    expect(screen.getByRole('img', { name: 'Cacurapalooza' })).toHaveAttribute(
      'src', '/roleta-cacurapalooza/cacurapalooza-logo-runtime.png',
    );
    expect(screen.getByText('Prêmio já fixado')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pular animação' }));
    expect(complete).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: 'Pular animação' })).not.toBeInTheDocument();
    expect(screen.getByText('Prêmio já fixado')).toBeInTheDocument();
  });

  it('uses a short reduced-motion sequence while preserving result feedback', () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    render(<SpectacleFrame sequenceKey="celebration" variant="celebration" reducedMotion
      onSequenceComplete={complete}><p>Rodada completa!</p></SpectacleFrame>);

    expect(screen.getByTestId('spectacle-frame')).toHaveAttribute('data-motion', 'reduced');
    expect(screen.getByText('Rodada completa!')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(199));
    expect(complete).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(complete).toHaveBeenCalledOnce();
  });

  it('preserves required feedback time and hides Skip when the message must be read', () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    render(<SpectacleFrame sequenceKey="correct" variant="correct" reducedMotion
      durationMs={800} reducedDurationMs={800} skippable={false}
      onSequenceComplete={complete}><p>ACERTOU!</p></SpectacleFrame>);

    expect(screen.queryByRole('button', { name: 'Pular animação' })).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(799));
    expect(complete).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(complete).toHaveBeenCalledOnce();
  });

  it('honors the operating-system reduced-motion preference', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const state = createDefaultPartyState(eventContent.initialChallenge);

    render(<App initialState={state} />);

    expect(screen.getByTestId('spectacle-frame')).toHaveAttribute('data-motion', 'reduced');
  });

  it('wraps participant screens and Skip never redraws a fixed category', async () => {
    const user = userEvent.setup();
    let state = createDefaultPartyState(eventContent.initialChallenge);
    const repository: AppRepository = {
      async load() { return state; },
      async save(next) { state = next; },
      async replace(next) { state = next; },
    };
    const random = vi.fn()
      .mockReturnValueOnce(0.01)
      .mockReturnValueOnce(0.9);
    render(<App initialState={state} repository={repository} random={random} />);

    expect(screen.getByTestId('participant-content')).toHaveAttribute('data-screen', 'invitation');
    expect(screen.getByTestId('spectacle-frame')).toContainElement(screen.getByTestId('participant-content'));
    await user.click(screen.getByRole('button', { name: 'Começar' }));
    expect(screen.getByTestId('participant-content')).toHaveAttribute('data-screen', 'nickname');
    await user.type(screen.getByLabelText('Apelido'), 'Bia');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(screen.getByTestId('wheel-visual')).toHaveAttribute('data-phase', 'ready');
    await user.click(screen.getByRole('button', { name: 'Girar roleta' }));
    expect(screen.getByTestId('wheel-visual')).toHaveAttribute('data-phase', 'spinning');
    expect(screen.getByTestId('wheel-visual')).not.toHaveAttribute('data-category');
    const callsAfterDraw = random.mock.calls.length;
    await user.click(screen.getByRole('button', { name: 'Pular animação' }));

    expect(random).toHaveBeenCalledTimes(callsAfterDraw);
    expect(screen.getByTestId('wheel-visual')).toHaveAttribute('data-category', 'prize');
    expect(screen.getByRole('button', { name: 'Ver Prêmio' })).toBeInTheDocument();
    expect(screen.getByTestId('spectacle-frame')).toHaveAttribute('data-variant', 'reveal');
  });

  it('honors the persisted reduced-motion setting and never renders forbidden copy', () => {
    const state = partyStateSchema.parse({
      ...createDefaultPartyState(eventContent.initialChallenge),
      settings: {
        ...createDefaultPartyState(eventContent.initialChallenge).settings,
        reducedMotion: true,
      },
    });
    render(<App initialState={state} />);

    expect(screen.getByTestId('spectacle-frame')).toHaveAttribute('data-motion', 'reduced');
    expect(screen.queryByText(/Tudo que o Sol Toca/i)).not.toBeInTheDocument();
  });
});
