import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { eventContent } from '../../content/eventContent';
import { createDefaultPartyState, partyStateSchema, type PartyState } from '../../model/partyState';
import { serializeBackup } from '../../storage/backup';
import { BackupControls, RESET_CONFIRMATION } from './BackupControls';

const now = () => '2026-08-03T21:00:00.000Z';

function completedState(): PartyState {
  const base = createDefaultPartyState(eventContent.initialChallenge);
  return partyStateSchema.parse({
    ...base,
    completedParticipationCount: 1,
    participations: [{
      id: 'p1', createdAt: now(), recordType: 'terminal-participation',
      normalizedNickname: 'bia', displayNickname: 'Bia', contentId: 'prize-1',
      contentText: 'Um prêmio', mainCategory: 'prize', terminalReason: 'prize-delivered',
      resultCopy: 'Prêmio entregue', pointsEarned: 0,
    }],
  });
}

function setup(options?: { state?: PartyState; failSave?: boolean; failReplace?: boolean; download?: () => void }) {
  const state = options?.state ?? completedState();
  let current = state;
  const repository = {
    save: vi.fn(async (next: PartyState) => {
      if (options?.failSave) throw new Error('save failed');
      current = next;
    }),
    replace: vi.fn(async (next: PartyState) => {
      if (options?.failReplace) throw new Error('replace failed');
      current = next;
    }),
  };
  const onStateChange = vi.fn((next: PartyState) => { current = next; });
  const download = vi.fn(options?.download ?? (() => {}));
  render(<BackupControls state={state} repository={repository} onStateChange={onStateChange}
    now={now} download={download} />);
  return { repository, onStateChange, download, get current() { return current; } };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('BackupControls', () => {
  it('marks export status only after the facilitator confirms that the download was saved', async () => {
    const user = userEvent.setup();
    const view = setup();

    await user.click(screen.getByRole('button', { name: 'Baixar backup' }));
    expect(view.download).toHaveBeenCalledOnce();
    expect(screen.getByText('O arquivo foi salvo?')).toBeInTheDocument();
    expect(view.repository.save).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Sim, foi salvo' }));

    await waitFor(() => expect(view.repository.save).toHaveBeenCalledOnce());
    expect(view.current.exportStatus).toEqual({ confirmedAt: now(), completedCount: 1 });
  });

  it('does not mark export status when confirmation is cancelled or download fails', async () => {
    const user = userEvent.setup();
    const cancelled = setup();
    await user.click(screen.getByRole('button', { name: 'Baixar backup' }));
    await user.click(screen.getByRole('button', { name: 'Ainda não' }));
    expect(cancelled.repository.save).not.toHaveBeenCalled();
    expect(cancelled.current.exportStatus.confirmedAt).toBeNull();

    const failingDownload = vi.fn(() => { throw new Error('blocked'); });
    cancelled.download.mockImplementation(failingDownload);
    await user.click(screen.getByRole('button', { name: 'Baixar backup' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível iniciar o download');
    expect(screen.queryByText('O arquivo foi salvo?')).not.toBeInTheDocument();
  });

  it('keeps export status unchanged and offers retry when confirmation save fails', async () => {
    const user = userEvent.setup();
    const view = setup({ failSave: true });
    await user.click(screen.getByRole('button', { name: 'Baixar backup' }));
    await user.click(screen.getByRole('button', { name: 'Sim, foi salvo' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não consegui confirmar o backup');
    expect(view.onStateChange).not.toHaveBeenCalled();
    expect(view.current.exportStatus.confirmedAt).toBeNull();
    expect(screen.getByRole('button', { name: 'Tentar confirmar novamente' })).toBeInTheDocument();
  });

  it('restores a valid JSON backup by replacing the complete state after confirmation', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    const restored = createDefaultPartyState(eventContent.initialChallenge);
    const view = setup();
    await user.upload(screen.getByLabelText('Arquivo para restaurar'),
      new File([serializeBackup(restored, now())], 'backup.json', { type: 'application/json' }));
    await user.click(screen.getByRole('button', { name: 'Restaurar backup' }));

    await waitFor(() => expect(view.repository.replace).toHaveBeenCalledWith(restored));
    expect(view.onStateChange).toHaveBeenCalledWith(restored);
    expect(globalThis.confirm).toHaveBeenCalledWith('Substituir todos os dados atuais por este backup?');
  });

  it.each([
    ['corrupt', '{não-json'],
    ['incompatible', JSON.stringify({ backupVersion: 2, exportedAt: now(), state: completedState() })],
  ])('rejects a %s restore without changing the current state', async (_label, serialized) => {
    const user = userEvent.setup();
    const view = setup();
    await user.upload(screen.getByLabelText('Arquivo para restaurar'),
      new File([serialized], 'backup.json', { type: 'application/json' }));
    await user.click(screen.getByRole('button', { name: 'Restaurar backup' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Backup inválido ou incompatível');
    expect(view.repository.replace).not.toHaveBeenCalled();
    expect(view.onStateChange).not.toHaveBeenCalled();
  });

  it('keeps the current state when repository replace fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    const view = setup({ failReplace: true });
    const restored = createDefaultPartyState(eventContent.initialChallenge);
    await user.upload(screen.getByLabelText('Arquivo para restaurar'),
      new File([serializeBackup(restored, now())], 'backup.json', { type: 'application/json' }));
    await user.click(screen.getByRole('button', { name: 'Restaurar backup' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível substituir os dados');
    expect(view.onStateChange).not.toHaveBeenCalled();
    expect(view.current.completedParticipationCount).toBe(1);
  });

  it('reports a file read error without attempting to parse or replace', async () => {
    const user = userEvent.setup();
    class FailingFileReader {
      result: string | ArrayBuffer | null = null;
      onload: ((event: ProgressEvent<FileReader>) => void) | null = null;
      onerror: ((event: ProgressEvent<FileReader>) => void) | null = null;
      readAsText() { this.onerror?.(new ProgressEvent('error') as ProgressEvent<FileReader>); }
    }
    vi.stubGlobal('FileReader', FailingFileReader);
    const view = setup();
    await user.upload(screen.getByLabelText('Arquivo para restaurar'),
      new File(['{}'], 'backup.json', { type: 'application/json' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível ler o arquivo');
    expect(view.repository.replace).not.toHaveBeenCalled();
  });

  it('requires the exact typed two-step reset confirmation and replaces with a fresh seed', async () => {
    const user = userEvent.setup();
    const view = setup();
    await user.click(screen.getByRole('button', { name: 'Zerar festa' }));
    const confirmButton = screen.getByRole('button', { name: 'Confirmar reset' });
    expect(confirmButton).toBeDisabled();
    await user.type(screen.getByLabelText(`Digite ${RESET_CONFIRMATION}`), 'zerar cacurapalooza');
    expect(confirmButton).toBeDisabled();
    await user.clear(screen.getByLabelText(`Digite ${RESET_CONFIRMATION}`));
    await user.type(screen.getByLabelText(`Digite ${RESET_CONFIRMATION}`), RESET_CONFIRMATION);
    await user.click(confirmButton);

    await waitFor(() => expect(view.repository.replace).toHaveBeenCalledOnce());
    expect(view.current).not.toBe(completedState());
    expect(view.current.completedParticipationCount).toBe(0);
    expect(view.current.challenge.current).toEqual(eventContent.initialChallenge);
  });
});
