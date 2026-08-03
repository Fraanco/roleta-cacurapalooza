import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { eventContent } from '../content/eventContent';
import { createDefaultPartyState, type PartyState } from '../model/partyState';
import { App, type AppRepository } from './App';
import { RESET_CONFIRMATION } from './facilitator/BackupControls';

class MemoryAppRepository implements AppRepository {
  current: PartyState | null;
  failNext = false;

  constructor(initial = createDefaultPartyState(eventContent.initialChallenge)) {
    this.current = initial;
  }

  async load(): Promise<PartyState | null> { return this.current; }
  async save(next: PartyState): Promise<void> {
    if (this.failNext) {
      this.failNext = false;
      throw new Error('save failed');
    }
    this.current = next;
  }
  async replace(next: PartyState): Promise<void> { this.current = next; }
  async clear(): Promise<void> { this.current = null; }
}

function sequence(...values: number[]): () => number {
  let index = 0;
  return () => values[index++] ?? 0;
}

async function identify(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Começar' }));
  await user.type(screen.getByLabelText('Apelido'), 'Bia');
  await user.click(screen.getByRole('button', { name: 'Continuar' }));
}

afterEach(() => vi.restoreAllMocks());

describe('participant flow integration', () => {
  it('finishes a Prize only after explicit delivery and reload returns to Invitation with records', async () => {
    const user = userEvent.setup();
    const repository = new MemoryAppRepository();
    const view = render(<App repository={repository} random={sequence(0.8, 0.9, 0, 0)} />);
    await screen.findByRole('button', { name: 'Começar' });
    await identify(user);
    await user.click(screen.getByRole('button', { name: 'Girar roleta' }));
    await user.click(screen.getByRole('button', { name: 'Ver Prêmio' }));
    await user.click(screen.getAllByTestId('category-card')[0]);

    expect(repository.current!.participations).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Prêmio entregue!' }));
    expect(await screen.findByRole('heading', { name: /rodada completa/i })).toBeInTheDocument();
    expect(repository.current!.participations).toHaveLength(1);
    expect(repository.current!.completedParticipationCount).toBe(1);

    await user.click(screen.getByRole('button', { name: 'Próxima pessoa' }));
    expect(screen.getByRole('button', { name: 'Começar' })).toBeInTheDocument();

    view.unmount();
    render(<App repository={repository} initialState={repository.current!} />);
    expect(screen.getByRole('button', { name: 'Começar' })).toBeInTheDocument();
    expect(repository.current!.prizeResults).toHaveLength(1);
  });

  it('shows exactly Franco, Lustri and Ambos directly after a Quiz reveal', async () => {
    const user = userEvent.setup();
    render(<App repository={new MemoryAppRepository()} random={sequence(0, 0.9)} />);
    await screen.findByRole('button', { name: 'Começar' });
    await identify(user);
    await user.click(screen.getByRole('button', { name: 'Girar roleta' }));
    await user.click(screen.getByRole('button', { name: 'Ver Quiz' }));
    expect(screen.getAllByTestId('category-card').map((card) => card.textContent)).toEqual(['Franco', 'Lustri', 'Ambos']);
  });

  it('saves Surprise without a terminal and returns to the original reveal', async () => {
    const user = userEvent.setup();
    const repository = new MemoryAppRepository();
    render(<App repository={repository} random={sequence(0.8, 0, 0)} />);
    await screen.findByRole('button', { name: 'Começar' });
    await identify(user);
    await user.click(screen.getByRole('button', { name: 'Girar roleta' }));
    expect(screen.getByRole('heading', { name: 'Teste Surpresa' })).toBeInTheDocument();
    await user.click(screen.getAllByTestId('answer-card')[0]);
    await user.click(await screen.findByRole('button', { name: 'Continuar revelação' }));
    expect(screen.getByRole('button', { name: 'Ver Prêmio' })).toBeInTheDocument();
    expect(repository.current!.bothVotes).toHaveLength(1);
    expect(repository.current!.participations).toEqual([]);
  });

  it('keeps the same Mission visible after save failure and retries exactly once', async () => {
    const user = userEvent.setup();
    const repository = new MemoryAppRepository();
    repository.failNext = true;
    render(<App repository={repository} random={sequence(0.4, 0.9, 0, 0)} />);
    await screen.findByRole('button', { name: 'Começar' });
    await identify(user);
    await user.click(screen.getByRole('button', { name: 'Girar roleta' }));
    await user.click(screen.getByRole('button', { name: 'Ver Missão' }));
    await user.click(screen.getAllByTestId('category-card')[0]);
    await user.click(screen.getByRole('button', { name: 'Cumpriu' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não consegui salvar');
    const participantContent = screen.getByTestId('participant-content');
    expect(participantContent).toHaveTextContent('Sua missão');
    expect(participantContent).toHaveAttribute('inert');
    expect(participantContent).toHaveAttribute('aria-hidden', 'true');
    const retry = screen.getByRole('button', { name: 'Tentar novamente' });
    await waitFor(() => expect(retry).toHaveFocus());
    await user.click(retry);
    await waitFor(() => expect(repository.current!.participations).toHaveLength(1));
    expect(repository.current!.missionResults).toHaveLength(1);
  });

  it('hides the current Challenge until its card is selected and failure retains it', async () => {
    const user = userEvent.setup();
    const repository = new MemoryAppRepository();
    const current = repository.current!.challenge.current;
    render(<App repository={repository} random={sequence(0.4, 0.9, 0, 0)} />);
    await screen.findByRole('button', { name: 'Começar' });
    await identify(user);
    await user.click(screen.getByRole('button', { name: 'Girar roleta' }));
    await user.click(screen.getByRole('button', { name: 'Ver Missão' }));
    expect(screen.queryByText(current.text)).not.toBeInTheDocument();
    await user.click(screen.getAllByTestId('category-card')[2]);
    expect(screen.getByText(current.text)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Não cumpriu' }));
    expect(await screen.findByRole('heading', { name: /rodada completa/i })).toBeInTheDocument();
    expect(repository.current!.challenge.current).toEqual(current);
    expect(repository.current!.challenge.attempts).toHaveLength(1);
    expect(repository.current!.participations).toHaveLength(1);
  });

  it('blocks a corrupt initial snapshot and clears only after exact typed confirmation', async () => {
    const user = userEvent.setup();
    const repository = new MemoryAppRepository();
    repository.load = async () => { throw new Error('corrupt'); };
    render(<App repository={repository} />);
    expect(await screen.findByRole('heading', { name: 'Recuperar dados' })).toBeInTheDocument();
    expect(screen.getByText(/nenhum dado foi apagado automaticamente/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Preparar limpeza' }));
    const confirmClear = screen.getByRole('button', { name: 'Limpar e recomeçar' });
    expect(confirmClear).toBeDisabled();
    await user.type(screen.getByLabelText(`Digite ${RESET_CONFIRMATION}`), RESET_CONFIRMATION);
    await user.click(confirmClear);
    expect(await screen.findByRole('button', { name: 'Começar' })).toBeInTheDocument();
    expect(repository.current).toBeNull();
  });

  it('consumes a start requested during load so later Invitation remains visible', async () => {
    const user = userEvent.setup();
    const repository = new MemoryAppRepository();
    let releaseLoad!: (state: PartyState) => void;
    repository.load = () => new Promise((resolve) => { releaseLoad = resolve; });
    render(<App repository={repository} random={sequence(0.8, 0.9, 0, 0)} />);

    await user.click(screen.getByRole('button', { name: 'Começar' }));
    await act(async () => releaseLoad(repository.current!));
    await user.type(await screen.findByLabelText('Apelido'), 'Bia');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    await user.click(screen.getByRole('button', { name: 'Girar roleta' }));
    await user.click(screen.getByRole('button', { name: 'Ver Prêmio' }));
    await user.click(screen.getAllByTestId('category-card')[0]);
    await user.click(screen.getByRole('button', { name: 'Prêmio entregue!' }));
    await user.click(await screen.findByRole('button', { name: 'Próxima pessoa' }));

    expect(screen.getByRole('button', { name: 'Começar' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Apelido')).not.toBeInTheDocument();
  });

  it('keeps Recovery visible with retry feedback when clear rejects', async () => {
    const user = userEvent.setup();
    const repository = new MemoryAppRepository();
    repository.load = async () => { throw new Error('corrupt'); };
    let clearAttempts = 0;
    repository.clear = async () => {
      clearAttempts += 1;
      if (clearAttempts === 1) throw new Error('blocked');
      repository.current = null;
    };
    render(<App repository={repository} />);
    expect(await screen.findByRole('heading', { name: 'Recuperar dados' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Preparar limpeza' }));
    await user.type(screen.getByLabelText(`Digite ${RESET_CONFIRMATION}`), RESET_CONFIRMATION);
    await user.click(screen.getByRole('button', { name: 'Limpar e recomeçar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/não foi possível limpar/i);
    expect(screen.getByRole('button', { name: 'Limpar e recomeçar' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Limpar e recomeçar' }));
    expect(await screen.findByRole('button', { name: 'Começar' })).toBeInTheDocument();
    expect(clearAttempts).toBe(2);
  });
});
