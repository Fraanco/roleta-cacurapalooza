import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { eventContent } from '../../content/eventContent';
import { createDefaultPartyState, partyStateSchema, type PartyState } from '../../model/partyState';
import { App, type AppRepository } from '../App';
import { FacilitatorPanel } from './FacilitatorPanel';

const timestamp = '2026-08-03T20:00:00.000Z';

function stateWithResults(): PartyState {
  const base = createDefaultPartyState(eventContent.initialChallenge);
  const participations = [
    ['p1', 'bia', 'Bia', 'quiz'],
    ['p2', 'ana', 'Ana', 'mission'],
    ['p3', 'bia', 'Bia', 'prize'],
    ['p4', 'caio', 'Caio', 'quiz'],
    ['p5', 'ana', 'Ana', 'quiz'],
    ['p6', 'bia', 'Bia', 'mission'],
    ['p7', 'ana', 'Ana', 'prize'],
    ['p8', 'bia', 'Bia', 'quiz'],
    ['p9', 'ana', 'Ana', 'mission'],
    ['p10', 'bia', 'Bia', 'quiz'],
  ].map(([id, normalizedNickname, displayNickname, mainCategory]) => ({
    id,
    createdAt: timestamp,
    recordType: 'terminal-participation' as const,
    normalizedNickname,
    displayNickname,
    contentId: `${mainCategory}-1`,
    contentText: 'Conteúdo',
    mainCategory,
    terminalReason: mainCategory === 'quiz'
      ? 'objective-wrong' as const
      : mainCategory === 'mission'
        ? 'mission-success' as const
        : 'prize-delivered' as const,
    resultCopy: 'Resultado',
    pointsEarned: 0,
  }));
  return partyStateSchema.parse({
    ...base,
    completedParticipationCount: participations.length,
    participations,
    scores: {
      bia: { displayNickname: 'Bia', points: 3 },
      ana: { displayNickname: 'Ana', points: 3 },
      caio: { displayNickname: 'Caio', points: 1 },
    },
  });
}

describe('FacilitatorPanel', () => {
  it('opens discreetly only from Invitation and persists sole-category settings before play', async () => {
    const user = userEvent.setup();
    const initial = createDefaultPartyState(eventContent.initialChallenge);
    const repository: AppRepository & { current: PartyState } = {
      current: initial,
      async load() { return this.current; },
      async save(next) { this.current = next; },
      async replace(next) { this.current = next; },
    };
    render(<App initialState={initial} repository={repository} />);

    await user.click(screen.getByRole('button', { name: 'Abrir painel do facilitador' }));
    expect(screen.getByRole('heading', { name: 'Facilitador' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Baixar backup' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Apelido')).not.toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Quiz' }));
    await waitFor(() => expect(repository.current.settings.enabledCategories).toEqual(['mission', 'prize']));
    await user.click(screen.getByRole('checkbox', { name: 'Prêmio' }));
    await waitFor(() => expect(repository.current.settings.enabledCategories).toEqual(['mission']));
    await user.click(screen.getByRole('button', { name: 'Fechar painel' }));
    await user.click(screen.getByRole('button', { name: 'Começar' }));
    expect(screen.queryByLabelText('Apelido')).not.toBeInTheDocument();

    expect(screen.getByTestId('wheel-label-mission')).toHaveTextContent('Missão');
    expect(screen.queryByTestId('wheel-label-quiz')).not.toBeInTheDocument();
    expect(screen.queryByTestId('wheel-label-prize')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Abrir painel do facilitador' })).not.toBeInTheDocument();
  });

  it('persists category settings, permits a sole category, and rejects an empty set', async () => {
    const user = userEvent.setup();
    let state = createDefaultPartyState(eventContent.initialChallenge);
    const saveSettings = vi.fn(async (settings: PartyState['settings']) => {
      state = partyStateSchema.parse({ ...state, settings });
    });
    const view = render(<FacilitatorPanel state={state} onSaveSettings={saveSettings} onClose={() => {}} />);

    await user.click(screen.getByRole('checkbox', { name: 'Missão' }));
    state = partyStateSchema.parse({ ...state, settings: saveSettings.mock.calls.at(-1)![0] });
    view.rerender(<FacilitatorPanel state={state} onSaveSettings={saveSettings} onClose={() => {}} />);
    await user.click(screen.getByRole('checkbox', { name: 'Prêmio' }));
    state = partyStateSchema.parse({ ...state, settings: saveSettings.mock.calls.at(-1)![0] });
    view.rerender(<FacilitatorPanel state={state} onSaveSettings={saveSettings} onClose={() => {}} />);

    expect(state.settings.enabledCategories).toEqual(['quiz']);
    await user.click(screen.getByRole('checkbox', { name: 'Quiz' }));
    expect(saveSettings).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('alert')).toHaveTextContent('Mantenha pelo menos uma categoria ativa');
  });

  it('turns Surprise off with Quiz, disables it while unavailable, and persists reduced motion', async () => {
    const user = userEvent.setup();
    const state = createDefaultPartyState(eventContent.initialChallenge);
    const saveSettings = vi.fn(async (settings: PartyState['settings']) => { void settings; });
    const { rerender } = render(
      <FacilitatorPanel state={state} onSaveSettings={saveSettings} onClose={() => {}} />,
    );

    await user.click(screen.getByRole('checkbox', { name: 'Quiz' }));
    expect(saveSettings).toHaveBeenLastCalledWith({
      enabledCategories: ['mission', 'prize'],
      surpriseEnabled: false,
      reducedMotion: false,
    });

    const withoutQuiz = partyStateSchema.parse({
      ...state,
      settings: saveSettings.mock.calls.at(-1)![0],
    });
    rerender(<FacilitatorPanel state={withoutQuiz} onSaveSettings={saveSettings} onClose={() => {}} />);
    expect(screen.getByRole('checkbox', { name: 'Teste Surpresa' })).toBeDisabled();
    await user.click(screen.getByRole('checkbox', { name: 'Reduzir movimento' }));
    expect(saveSettings).toHaveBeenLastCalledWith(expect.objectContaining({ reducedMotion: true }));
  });

  it('shows participation count, export reminder, ranking tie order, and category totals', () => {
    render(<FacilitatorPanel state={stateWithResults()} onSaveSettings={async () => {}} onClose={() => {}} />);

    expect(screen.getByText('10 participações concluídas')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Hora de fazer um novo backup');
    expect(screen.getByText('Nenhum backup confirmado')).toBeInTheDocument();
    expect(screen.getAllByTestId('ranking-name').map((node) => node.textContent)).toEqual(['Bia', 'Ana', 'Caio']);
    expect(screen.getByText('Quiz: 5')).toBeInTheDocument();
    expect(screen.getByText('Missão: 3')).toBeInTheDocument();
    expect(screen.getByText('Prêmio: 2')).toBeInTheDocument();
  });

  it('breaks ranking ties by durable first appearance and uses a deterministic score-only fallback', () => {
    const base = createDefaultPartyState(eventContent.initialChallenge);
    const participation = (id: string, nickname: string, createdAt: string) => ({
      id,
      createdAt,
      recordType: 'terminal-participation' as const,
      normalizedNickname: nickname,
      displayNickname: nickname,
      contentId: 'prize-1',
      contentText: 'Prêmio',
      mainCategory: 'prize' as const,
      terminalReason: 'prize-delivered' as const,
      resultCopy: 'Prêmio entregue',
      pointsEarned: 0,
    });
    const state = partyStateSchema.parse({
      ...base,
      completedParticipationCount: 2,
      participations: [
        participation('p-2', '2', '2026-08-03T20:00:00.000Z'),
        participation('p-1', '1', '2026-08-03T20:01:00.000Z'),
      ],
      scores: {
        '2': { displayNickname: '2', points: 3 },
        '1': { displayNickname: '1', points: 3 },
        zed: { displayNickname: 'Zed', points: 3 },
        amy: { displayNickname: 'Amy', points: 3 },
      },
    });

    render(<FacilitatorPanel state={state} onSaveSettings={async () => {}} onClose={() => {}} />);

    expect(screen.getAllByTestId('ranking-name').map((node) => node.textContent)).toEqual([
      '2', '1', 'Amy', 'Zed',
    ]);
  });

  it('keeps confirmed settings on save failure and offers a coherent retry', async () => {
    const user = userEvent.setup();
    const state = createDefaultPartyState(eventContent.initialChallenge);
    let attempt = 0;
    const saveSettings = vi.fn(async () => {
      attempt += 1;
      if (attempt === 1) throw new Error('disk full');
    });
    render(<FacilitatorPanel state={state} onSaveSettings={saveSettings} onClose={() => {}} />);

    await user.click(screen.getByRole('checkbox', { name: 'Missão' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não consegui salvar');
    expect(screen.getByRole('checkbox', { name: 'Missão' })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    await waitFor(() => expect(saveSettings).toHaveBeenCalledTimes(2));
  });

  it('shows the shared save-error retry when repository settings persistence fails', async () => {
    const user = userEvent.setup();
    const initial = createDefaultPartyState(eventContent.initialChallenge);
    let current = initial;
    let failNext = true;
    const repository: AppRepository = {
      async load() { return current; },
      async save(next) {
        if (failNext) {
          failNext = false;
          throw new Error('save failed');
        }
        current = next;
      },
      async replace(next) { current = next; },
    };
    render(<App initialState={initial} repository={repository} />);
    await user.click(screen.getByRole('button', { name: 'Abrir painel do facilitador' }));
    await user.click(screen.getByRole('checkbox', { name: 'Missão' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não consegui salvar');
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    await waitFor(() => expect(current.settings.enabledCategories).toEqual(['quiz', 'prize']));
  });
});
